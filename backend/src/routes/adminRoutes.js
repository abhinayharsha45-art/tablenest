import express from 'express';
const router = express.Router();
import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import Booking from '../models/Booking.js';
import Subscriber from '../models/Subscriber.js';
import { HttpError, wrap, str } from '../utils/helpers.js';
import { protect, allow } from '../middleware/auth.js';

router.use(protect, allow('admin'));

// allowed moves: from current status -> new status
const MOVES = { pending: ['approved', 'rejected'], approved: ['suspended'], suspended: ['approved'], rejected: ['approved'] };

router.get('/restaurants', wrap(async (req, res) => {
  const restaurants = await Restaurant.find().populate('owner', 'name email').sort({ createdAt: -1 });
  res.json({ restaurants });
}));

router.patch('/restaurants/:id', wrap(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);
  if (!restaurant) throw new HttpError(404, 'Restaurant not found');
  const status = str(req.body.status);
  if (!MOVES[restaurant.status].includes(status)) throw new HttpError(400, `Cannot change ${restaurant.status} to ${status}`);
  restaurant.status = status;
  await restaurant.save();
  res.json({ restaurant });
}));

router.get('/stats', wrap(async (req, res) => {
  const [users, restaurants, bookings, subscribers] = await Promise.all([
    User.find().select('role'),
    Restaurant.find().select('name status'),
    Booking.find().select('restaurant status guests'),
    Subscriber.countDocuments(),
  ]);
  const count = (rows, key) => rows.reduce((acc, r) => ({ ...acc, [r[key]]: (acc[r[key]] || 0) + 1 }), {});
  const perRestaurant = count(bookings.filter((b) => b.status !== 'cancelled'), 'restaurant');
  res.json({
    totals: {
      users: users.length, restaurants: restaurants.length, bookings: bookings.length, subscribers,
      guests: bookings.filter((b) => b.status !== 'cancelled').reduce((n, b) => n + b.guests, 0),
    },
    usersByRole: count(users, 'role'),
    restaurantsByStatus: count(restaurants, 'status'),
    bookingsByStatus: count(bookings, 'status'),
    top: restaurants
      .map((r) => ({ name: r.name, bookings: perRestaurant[r.id] || 0 }))
      .sort((a, b) => b.bookings - a.bookings).slice(0, 5),
  });
}));

export default router;
