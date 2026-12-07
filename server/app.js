import express from 'express';
import cors from 'cors';
import { clerkMiddleware } from '@clerk/express';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { connectDB } from './config/db.js';

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Aroma Bakes API' });
});

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use('/api', publicRoutes);
app.use(
  '/api/admin',
  clerkMiddleware({ authorizedParties: allowedOrigins }),
  adminRoutes
);

app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(' ') });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with this unique value already exists.' });
  }

  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) {
    console.error('Server error:', err);
  }
  res.status(statusCode).json({
    message: err.message || 'An unexpected server error occurred.',
  });
});

export default app;