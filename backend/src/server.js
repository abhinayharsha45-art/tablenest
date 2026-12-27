import './loadEnv.js'; // must be first
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import seed from './utils/seed.js';
import authRoutes from './routes/authRoutes.js';
import restaurantRoutes from './routes/restaurantRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import ownerRoutes from './routes/ownerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

for (const name of ['MONGO_URI', 'JWT_SECRET']) {
  if (!process.env[name]) {
    console.error(`${name} is missing in backend/.env`);
    process.exit(1);
  }
}
await connectDB();
if (process.env.SEED_DEMO === 'true') await seed();

const app = express();
// Hosts like Render sit in front of the app, so read the visitor's own address for the login limit
app.set('trust proxy', 1);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5174' }));
app.use(express.json({ limit: '100kb' }));
app.use((req, res, next) => { req.body = req.body || {}; next(); });

app.get('/', (req, res) => res.json({ message: 'TableNest API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', restaurantRoutes);
app.use((req, res) => res.status(404).json({ message: 'Not found' }));

app.use((err, req, res, next) => {
  let status = err.status || 500;
  if (err instanceof mongoose.Error.CastError || err.name === 'MulterError') status = 400;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on the server' : err.message });
});

const port = process.env.PORT || 5050;
app.listen(port, () => console.log(`Server running on port ${port}`));
