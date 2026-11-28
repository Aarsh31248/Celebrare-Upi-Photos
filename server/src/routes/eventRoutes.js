import express from 'express';
import Event from '../models/Event.js';
import Photo from '../models/Photo.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

const BANK_DOMAIN_MAP = {
  'HDFC Bank': 'hdfcbank.net',
  'ICICI Bank': 'icicibank.com',
  'State Bank of India': 'sbi.co.in',
  'Axis Bank': 'axisbank.com',
  'Kotak Mahindra Bank': 'kotak.com',
  'Punjab National Bank': 'pnb.co.in',
};

// GET all public events with photographer basic info
router.get('/events', async (req, res) => {
  try {
    const events = await Event.find()
      .populate('photographer', 'name studioName email')
      .sort({ createdAt: 1 });
    res.json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single event + its watermarked preview photos
router.get('/events/:slug', async (req, res) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug }).populate(
      'photographer',
      'name studioName email'
    );
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const photos = await Photo.find({ event: event._id })
      .select('-fullResUrl')
      .sort({ photoCode: 1 });
    res.json({ event, photos });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create a new event with event-specific payment settings (Protected)
router.post('/events', requireAuth, async (req, res) => {
  try {
    const {
      title,
      location,
      eventDate,
      pricePerPhoto,
      upiId,
      bankName,
      accountLast4,
    } = req.body;

    if (!title || !upiId || !accountLast4) {
      return res
        .status(400)
        .json({ message: 'Event title, Direct UPI ID, and Account Last 4 digits are required.' });
    }

    const selectedBank = bankName || 'HDFC Bank';
    const trustedSenderDomain = BANK_DOMAIN_MAP[selectedBank] || 'hdfcbank.net';
    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()
      .toString()
      .slice(-4)}`;

    const event = await Event.create({
      title: title.trim(),
      slug,
      location: location?.trim() || 'Jaipur, Rajasthan',
      eventDate: eventDate?.trim() || 'December 12, 2026',
      coverImage:
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
      pricePerPhoto: Number(pricePerPhoto) || 50,
      upiId: upiId.toLowerCase().trim(),
      bankName: selectedBank,
      trustedSenderDomain,
      accountLast4: accountLast4.trim(),
      photographer: req.photographer._id,
    });

    await Photo.create([
      {
        event: event._id,
        photoCode: 'EVT-301',
        title: 'Stage Highlight Portrait',
        previewUrl:
          'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=600&q=60',
        fullResUrl:
          'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1600&q=95',
      },
      {
        event: event._id,
        photoCode: 'EVT-302',
        title: 'Candid Guest Celebration',
        previewUrl:
          'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=60',
        fullResUrl:
          'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1600&q=95',
      },
      {
        event: event._id,
        photoCode: 'EVT-303',
        title: 'Evening Lights Group Shot',
        previewUrl:
          'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=600&q=60',
        fullResUrl:
          'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1600&q=95',
      },
    ]);

    const populated = await Event.findById(event._id).populate(
      'photographer',
      'name studioName email'
    );
    res.status(201).json({ event: populated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PATCH update event-specific payment settings (Protected - owner only)
router.patch('/events/:id/payment-settings', requireAuth, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.photographer.toString() !== req.photographer._id.toString()) {
      return res.status(403).json({ message: 'You can only edit payment settings for your own events.' });
    }

    const { upiId, bankName, accountLast4, pricePerPhoto } = req.body;
    if (upiId) event.upiId = upiId.toLowerCase().trim();
    if (bankName) {
      event.bankName = bankName;
      event.trustedSenderDomain = BANK_DOMAIN_MAP[bankName] || 'hdfcbank.net';
    }
    if (accountLast4) event.accountLast4 = accountLast4.trim();
    if (pricePerPhoto !== undefined) event.pricePerPhoto = Number(pricePerPhoto) || 50;

    await event.save();
    const updated = await Event.findById(event._id).populate(
      'photographer',
      'name studioName email'
    );
    res.json({ event: updated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;