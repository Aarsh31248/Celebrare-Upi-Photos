import jwt from 'jsonwebtoken';
import Photographer from '../models/Photographer.js';

const JWT_SECRET = process.env.JWT_SECRET || 'celebrare_jwt_secret_2026';

export const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: 'Authentication required. Please log in.' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const photographer = await Photographer.findById(decoded.id).select('-passwordHash');
    if (!photographer) {
      return res.status(401).json({ message: 'Photographer account not found.' });
    }

    req.photographer = photographer;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired session. Please log in again.' });
  }
};