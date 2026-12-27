import express from 'express';
const router = express.Router();
import crypto from 'crypto';
import Restaurant from '../models/Restaurant.js';
import Booking from '../models/Booking.js';
import { HttpError, wrap, str, isEmail, isDate, slotDate } from '../utils/helpers.js';
import { protect } from '../middleware/auth.js';
import { reserveSeats, releaseSeats } from '../utils/seats.js';

router.use(protect);

router.post('/', wrap(async (req, res) => {
  const restaurant = await Restaurant.findOne({ slug: str(req.body.slug), status: 'approved' });
  if (!restaurant) throw new HttpError(404, 'Restaurant not found');
  const date = str(req.body.date);
  const time = str(req.body.time);
  const guests = Number(req.body.guests);
  if (!isDate(date) || !restaurant.timeSlots.includes(time)) throw new HttpError(400, 'Choose a valid date and time');
  if (slotDate(date, time) <= new Date()) throw new HttpError(400, 'That time has already passed');
  if (!Number.isInteger(guests) || guests < 1 || guests > 20) throw new HttpError(400, 'Guests must be between 1 and 20');

  const name = str(req.body.name, 80) || req.user.name;
  const email = str(req.body.email) || req.user.email;
  const phone = str(req.body.phone, 20);
  if (!isEmail(email)) throw new HttpError(400, 'Enter a valid email');
  if (!phone) throw new HttpError(400, 'Enter a phone number');

  await reserveSeats(restaurant, date, time, guests);
  try {
    const booking = await Booking.create({
      code: `TN-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      user: req.user._id, restaurant: restaurant._id, date, time, guests, name, email, phone,
      occasion: str(req.body.occasion, 40), requests: str(req.body.requests, 500),
    });
    res.status(201).json({ booking });
  } catch (err) {
    await releaseSeats(restaurant._id, date, time, guests);
    throw err;
  }
}));

router.get('/mine', wrap(async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate('restaurant', 'name slug image city address cuisine')
    .sort({ date: -1, time: -1 });
  const now = new Date();
  const upcoming = [];
  const history = [];
  for (const b of bookings) {
    (b.status === 'confirmed' && slotDate(b.date, b.time) > now ? upcoming : history).push(b);
  }
  res.json({ upcoming: upcoming.reverse(), history });
}));

router.patch('/:id/cancel', wrap(async (req, res) => {
  const current = await Booking.findOne({ _id: req.params.id, user: req.user._id });
  if (!current) throw new HttpError(404, 'Booking not found');
  if (slotDate(current.date, current.time) <= new Date()) throw new HttpError(400, 'This booking can no longer be cancelled');
  const booking = await Booking.findOneAndUpdate({ _id: current._id, status: 'confirmed' }, { status: 'cancelled' }, { returnDocument: 'after' });
  if (!booking) throw new HttpError(400, 'This booking can no longer be cancelled');
  await releaseSeats(booking.restaurant, booking.date, booking.time, booking.guests);
  res.json({ booking });
}));

export default router;
