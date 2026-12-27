import express from 'express';
const router = express.Router();
import Restaurant from '../models/Restaurant.js';
import Review from '../models/Review.js';
import Slot from '../models/Slot.js';
import Subscriber from '../models/Subscriber.js';
import { HttpError, wrap, str, escapeRegex, isEmail, isDate, slotDate } from '../utils/helpers.js';

const list = (v) => str(v).split(',').map((s) => s.trim()).filter(Boolean);
const SORTS = { newest: { createdAt: -1 }, priceAsc: { priceRange: 1, createdAt: -1 }, priceDesc: { priceRange: -1, createdAt: -1 } };

router.get('/restaurants', wrap(async (req, res) => {
  const filter = { status: 'approved' };
  const q = str(req.query.q, 60);
  const city = str(req.query.city, 60);
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: rx }, { cuisine: rx }, { tags: rx }];
  }
  if (city) {
    const rx = new RegExp(escapeRegex(city), 'i');
    filter.$and = [{ $or: [{ city: rx }, { address: rx }] }];
  }
  const cuisines = list(req.query.cuisine);
  if (cuisines.length) filter.cuisine = { $in: cuisines.map((c) => new RegExp(escapeRegex(c), 'i')) };
  const prices = list(req.query.price).map(Number).filter((n) => n >= 1 && n <= 4);
  if (prices.length) filter.priceRange = { $in: prices };
  if (req.query.featured) filter.featured = true;
  const restaurants = await Restaurant.find(filter).sort(SORTS[req.query.sort] || SORTS.newest).limit(100);
  res.json({ restaurants });
}));

router.get('/restaurants/:slug', wrap(async (req, res) => {
  const restaurant = await Restaurant.findOne({ slug: req.params.slug, status: 'approved' });
  if (!restaurant) throw new HttpError(404, 'Restaurant not found');
  const reviews = await Review.find({ restaurant: restaurant._id }).sort({ visitedOn: -1 }).limit(10);
  res.json({ restaurant, reviews });
}));

router.get('/restaurants/:slug/availability', wrap(async (req, res) => {
  const date = str(req.query.date);
  if (!isDate(date)) throw new HttpError(400, 'Choose a valid date');
  const restaurant = await Restaurant.findOne({ slug: req.params.slug, status: 'approved' });
  if (!restaurant) throw new HttpError(404, 'Restaurant not found');
  const taken = await Slot.find({ restaurant: restaurant._id, date });
  const booked = Object.fromEntries(taken.map((s) => [s.time, s.booked]));
  const slots = restaurant.timeSlots
    .filter((time) => slotDate(date, time) > new Date())
    .map((time) => ({ time, seatsLeft: Math.max(0, restaurant.totalSeats - (booked[time] || 0)) }));
  res.json({ slots });
}));

router.post('/subscribe', wrap(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  if (!isEmail(email)) throw new HttpError(400, 'Enter a valid email');
  await Subscriber.updateOne({ email }, { $setOnInsert: { email } }, { upsert: true });
  res.json({ message: 'You are on the list' });
}));

export default router;
