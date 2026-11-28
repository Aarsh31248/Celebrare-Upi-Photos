import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Photographer from '../models/Photographer.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'celebrare_jwt_secret_2026';

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/signup
router.post('/signup', async (req, res) => {
  try {
    const { name, studioName, email, password } = req.body;
    if (!name || !studioName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters.' });
    }

    const existing = await Photographer.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const photographer = await Photographer.create({
      name: name.trim(),
      studioName: studioName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
    });

    const token = signToken(photographer._id);
    res.status(201).json({
      token,
      photographer: {
        _id: photographer._id,
        name: photographer.name,
        studioName: photographer.studioName,
        email: photographer.email,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const photographer = await Photographer.findOne({ email: email.toLowerCase().trim() });
    if (!photographer) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, photographer.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = signToken(photographer._id);
    res.json({
      token,
      photographer: {
        _id: photographer._id,
        name: photographer.name,
        studioName: photographer.studioName,
        email: photographer.email,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ photographer: req.photographer });
});

export default router;