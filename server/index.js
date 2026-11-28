import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import authRoutes from './src/routes/authRoutes.js';
import eventRoutes from './src/routes/eventRoutes.js';
import paymentRoutes from './src/routes/paymentRoutes.js';
import webhookRoutes from './src/routes/webhookRoutes.js';

dotenv.config();

const app = express();

// Allow both local dev and deployed frontend URL(s)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like MacroDroid, mobile apps, Postman, curl)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());

// Ensure MongoDB connection is ready on every serverless cold start
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('Database connection failed:', err);
    res.status(500).json({ message: 'Database connection error' });
  }
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'Celebrare UPI API Server is live' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Celebrare UPI Server is running!' });
});

app.use('/api/auth', authRoutes);
app.use('/api', eventRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/webhooks', webhookRoutes);

// Start HTTP listener only in local development (Vercel sets VERCEL=1 automatically)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  });
}

export default app;