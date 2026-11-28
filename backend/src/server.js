import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { webhook } from './checkout.js';
import { HttpError } from './utils/errors.js';
import { pathToFileURL } from 'node:url';
import authRoutes from './routes/auth.routes.js';
import restaurantRoutes from './routes/restaurants.routes.js';
import foodItemRoutes from './routes/foodItems.routes.js';
import orderRoutes from './routes/orders.routes.js';
import userRoutes from './routes/users.routes.js';
import miscRoutes from './routes/misc.routes.js';

dotenv.config();

export const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000' }));
app.post('/api/payments/webhook', express.raw({ type:'application/json' }), webhook);
app.use(express.json({limit:'64kb'}));

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/restaurants', restaurantRoutes);
app.use('/api/food-items', foodItemRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api', miscRoutes);

// Centralized error handler so a thrown/rejected error in any route
// doesn't crash the process — it comes back as a normal 500 JSON response.
app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error:err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error:'Invalid JSON.' });
  if (err.code === '23503') return res.status(409).json({ error:'This record is in use by an order.' });
  console.error('Request failed', err.name, err.code);
  res.status(500).json({ error:'The server could not complete the request.' });
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled DB/route error:', err);
});

const PORT = process.env.PORT || 4000;
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) app.listen(PORT, () => {
  console.log(`HungryHub API listening on http://localhost:${PORT}`);
});
