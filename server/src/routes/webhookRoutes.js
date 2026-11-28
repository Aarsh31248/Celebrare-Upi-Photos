import express from 'express';
import Event from '../models/Event.js';
import PaymentIntent from '../models/PaymentIntent.js';
import Photo from '../models/Photo.js';
import AuditLog from '../models/AuditLog.js';
import { verifyEmailTrust, parseBankEmailBody } from '../utils/emailParser.js';
import { notifyPaymentUpdate } from '../utils/sseManager.js';

const router = express.Router();

// POST /api/webhooks/bank-email
router.post('/bank-email', async (req, res) => {
  try {
    const incomingSecret = req.headers['x-webhook-secret'];
    if (incomingSecret !== process.env.WEBHOOK_SECRET) {
      return res.status(401).json({ message: 'Invalid webhook secret' });
    }

    const {
      source,
      senderEmail,
      authResults,
      subject,
      body,
      emailSubject,
      emailBody,
    } = req.body;

    const finalSubject = subject || emailSubject || '';
    const finalBody = body || emailBody || '';

    // 1. Trust Check: Either verified MacroDroid SMS webhook OR Official Bank Email (SPF/DKIM Pass)
    let trustCheck;
    if (source === 'MACRODROID_SMS') {
      trustCheck = { trusted: true, senderDomain: 'pnb.co.in', channel: 'ANDROID_SMS' };
    } else {
      trustCheck = verifyEmailTrust({ senderEmail, authResults });
    }

    const parsed = parseBankEmailBody(finalSubject, finalBody);

    if (!trustCheck.trusted) {
      const log = await AuditLog.create({
        verdict: 'REJECTED_UNTRUSTED',
        reason: trustCheck.reason,
        senderEmail: senderEmail || 'unknown',
        authStatus: authResults || 'none',
        extractedAmount: parsed.amount,
        extractedUtr: parsed.utrNumber,
        rawSubject: finalSubject,
      });
      return res.status(403).json({ status: 'REJECTED_UNTRUSTED', reason: trustCheck.reason, log });
    }

    if (!parsed.amount || !parsed.utrNumber) {
      const log = await AuditLog.create({
        verdict: 'UNMATCHED',
        reason: 'Could not extract valid INR amount or 12-digit UTR number from email body.',
        senderEmail,
        authStatus: authResults,
        rawSubject: subject,
      });
      return res.status(400).json({ status: 'UNMATCHED', reason: log.reason, log });
    }

    // 2. Replay / Duplicate UTR Check
    const existingUtr = await PaymentIntent.findOne({ utrNumber: parsed.utrNumber });
    if (existingUtr) {
      const log = await AuditLog.create({
        verdict: 'REJECTED_DUPLICATE',
        reason: `Duplicate transaction blocked! UTR ${parsed.utrNumber} was already used for order ${existingUtr.referenceCode}.`,
        senderEmail,
        authStatus: authResults,
        extractedAmount: parsed.amount,
        extractedUtr: parsed.utrNumber,
        matchedReferenceCode: existingUtr.referenceCode,
        rawSubject: subject,
      });
      return res.status(409).json({ status: 'REJECTED_DUPLICATE', reason: log.reason, log });
    }

    // 3. Match Events configured with this Bank Domain & Account Last 4
    const eventQuery = { trustedSenderDomain: trustCheck.senderDomain };
    if (parsed.accountLast4) eventQuery.accountLast4 = parsed.accountLast4;

    const matchingEvents = await Event.find(eventQuery).populate('photographer');
    if (matchingEvents.length === 0) {
      const log = await AuditLog.create({
        verdict: 'UNMATCHED',
        reason: `No event configured with bank domain ${trustCheck.senderDomain} & account ${parsed.accountLast4 || 'N/A'}.`,
        senderEmail,
        authStatus: authResults,
        extractedAmount: parsed.amount,
        extractedUtr: parsed.utrNumber,
        rawSubject: subject,
      });
      return res.status(404).json({ status: 'UNMATCHED', reason: log.reason, log });
    }

    const matchingEventIds = matchingEvents.map((e) => e._id);
    const now = new Date();

    // 4. Find active PENDING PaymentIntent within 5-minute window matching exact amount
    const activeIntent = await PaymentIntent.findOne({
      event: { $in: matchingEventIds },
      exactAmount: parsed.amount,
      status: 'PENDING',
      expiresAt: { $gt: now },
    })
      .populate('event')
      .sort({ createdAt: 1 });

    if (activeIntent) {
      activeIntent.status = 'CONFIRMED';
      activeIntent.utrNumber = parsed.utrNumber;
      activeIntent.payerVpa = parsed.payerVpa;
      activeIntent.confirmedAt = now;
      await activeIntent.save();

      const unlockedPhotos = await Photo.find({ _id: { $in: activeIntent.photoIds } });

      notifyPaymentUpdate(activeIntent._id, {
        status: 'CONFIRMED',
        utrNumber: parsed.utrNumber,
        unlockedPhotos,
      });

      const log = await AuditLog.create({
        verdict: 'ACCEPTED',
        reason: `Verified ₹${parsed.amount} for ${activeIntent.event.title} (${activeIntent.referenceCode}). Photos unlocked!`,
        senderEmail,
        authStatus: authResults,
        extractedAmount: parsed.amount,
        extractedUtr: parsed.utrNumber,
        matchedReferenceCode: activeIntent.referenceCode,
        rawSubject: subject,
      });

      return res.json({ status: 'ACCEPTED', intent: activeIntent, unlockedPhotos, log });
    }

    // 5. Check if payment arrived AFTER the 5-minute expiry window
    const expiredIntent = await PaymentIntent.findOne({
      event: { $in: matchingEventIds },
      exactAmount: parsed.amount,
      status: { $in: ['PENDING', 'EXPIRED'] },
      expiresAt: { $lte: now },
    }).sort({ createdAt: -1 });

    if (expiredIntent) {
      expiredIntent.status = 'LATE_PAYMENT_REVIEW';
      expiredIntent.utrNumber = parsed.utrNumber;
      expiredIntent.payerVpa = parsed.payerVpa;
      await expiredIntent.save();

      notifyPaymentUpdate(expiredIntent._id, {
        status: 'LATE_PAYMENT_REVIEW',
        utrNumber: parsed.utrNumber,
      });

      const log = await AuditLog.create({
        verdict: 'FLAGGED_LATE',
        reason: `Payment of ₹${parsed.amount} arrived AFTER 5-minute expiry for ${expiredIntent.referenceCode}. Held for review.`,
        senderEmail,
        authStatus: authResults,
        extractedAmount: parsed.amount,
        extractedUtr: parsed.utrNumber,
        matchedReferenceCode: expiredIntent.referenceCode,
        rawSubject: subject,
      });

      return res.status(202).json({ status: 'FLAGGED_LATE', intent: expiredIntent, log });
    }

    const log = await AuditLog.create({
      verdict: 'UNMATCHED',
      reason: `No pending payment request found for ₹${parsed.amount} matching account XX${parsed.accountLast4 || '****'}.`,
      senderEmail,
      authStatus: authResults,
      extractedAmount: parsed.amount,
      extractedUtr: parsed.utrNumber,
      rawSubject: subject,
    });

    return res.status(404).json({ status: 'UNMATCHED', reason: log.reason, log });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET recent security & payment audit logs
router.get('/audit-logs', async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(20);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;