import express from 'express';
import Event from '../models/Event.js';
import Photo from '../models/Photo.js';
import PaymentIntent from '../models/PaymentIntent.js';
import { addSseClient } from '../utils/sseManager.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST create a 5-minute UPI payment request using Event-Specific UPI Settings
router.post('/create', async (req, res) => {
  try {
    const { eventId, photoIds, guestName } = req.body;
    if (!photoIds || photoIds.length === 0) {
      return res.status(400).json({ message: 'Select at least one photo.' });
    }

    const event = await Event.findById(eventId).populate('photographer');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const baseAmount = event.pricePerPhoto * photoIds.length;
    const now = new Date();

    // Prevent amount collision across active PENDING intents sharing the same event bank account
    const matchingEvents = await Event.find({
      trustedSenderDomain: event.trustedSenderDomain,
      accountLast4: event.accountLast4,
    }).select('_id');
    const eventIds = matchingEvents.map((e) => e._id);

    const activeIntents = await PaymentIntent.find({
      event: { $in: eventIds },
      baseAmount,
      status: 'PENDING',
      expiresAt: { $gt: now },
    });

    const usedAmounts = new Set(activeIntents.map((item) => item.exactAmount));
    let exactAmount = baseAmount;
    let offset = 1;
    while (usedAmounts.has(exactAmount)) {
      exactAmount = Number((baseAmount + offset * 0.01).toFixed(2));
      offset += 1;
    }

    const referenceCode = `CEL-${Math.floor(1000 + Math.random() * 9000)}`;
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    const upiUri = `upi://pay?pa=${encodeURIComponent(event.upiId)}&pn=${encodeURIComponent(
      event.photographer.studioName
    )}&am=${exactAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(referenceCode)}`;

    const intent = await PaymentIntent.create({
      referenceCode,
      guestName: guestName?.trim() || 'Event Guest',
      photographer: event.photographer._id,
      event: event._id,
      photoIds,
      baseAmount,
      exactAmount,
      upiUri,
      expiresAt,
    });

    res.status(201).json(intent);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET received payments & transaction IDs for logged-in photographer's dashboard
router.get('/my-payments', requireAuth, async (req, res) => {
  try {
    const intents = await PaymentIntent.find({ photographer: req.photographer._id })
      .populate('event', 'title upiId bankName accountLast4')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(intents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET payment status (+ unlocked fullResUrls ONLY if confirmed)
router.get('/:id', async (req, res) => {
  try {
    const intent = await PaymentIntent.findById(req.params.id).populate('photographer event');
    if (!intent) return res.status(404).json({ message: 'Payment request not found' });

    if (intent.status === 'PENDING' && new Date() > intent.expiresAt) {
      intent.status = 'EXPIRED';
      await intent.save();
    }

    let unlockedPhotos = [];
    if (intent.status === 'CONFIRMED') {
      unlockedPhotos = await Photo.find({ _id: { $in: intent.photoIds } });
    }

    res.json({ intent, unlockedPhotos });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET SSE real-time stream for a payment intent
router.get('/:id/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  addSseClient(req.params.id, res);
});

// POST helper endpoint for demo: force-expire a payment intent immediately
router.post('/:id/force-expire', async (req, res) => {
  try {
    const intent = await PaymentIntent.findById(req.params.id);
    if (!intent) return res.status(404).json({ message: 'Not found' });
    intent.expiresAt = new Date(Date.now() - 1000);
    intent.status = 'EXPIRED';
    await intent.save();
    res.json(intent);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST photographer manually approves a LATE_PAYMENT_REVIEW intent
router.post('/:id/approve-late', requireAuth, async (req, res) => {
  try {
    const intent = await PaymentIntent.findById(req.params.id);
    if (!intent) return res.status(404).json({ message: 'Not found' });
    if (intent.photographer.toString() !== req.photographer._id.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    intent.status = 'CONFIRMED';
    intent.confirmedAt = new Date();
    await intent.save();
    res.json(intent);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;