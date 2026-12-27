import express from 'express';
const router = express.Router();
import Restaurant from '../models/Restaurant.js';
import Booking from '../models/Booking.js';
import { HttpError, wrap, str, isDate, slotDate } from '../utils/helpers.js';
import { protect, allow } from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import cloudinary from '../config/cloudinary.js';
import { releaseSeats } from '../utils/seats.js';

router.use(protect, allow('owner'));

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'restaurant';
const csv = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);

// Only these fields can be set by an owner. Status, rating and badges stay with the platform.
function readForm(body) {
  const data = {
    name: str(body.name, 80), cuisine: str(body.cuisine, 60), city: str(body.city, 60),
    description: str(body.description, 1500), chef: str(body.chef, 80), address: str(body.address, 200),
    priceRange: Number(body.priceRange), totalSeats: Number(body.totalSeats),
    tags: csv(body.tags).slice(0, 10), timeSlots: [...new Set(csv(body.timeSlots))].sort(),
  };
  if (!data.name || !data.cuisine || !data.city) throw new HttpError(400, 'Name, cuisine and city are required');
  if (!(data.priceRange >= 1 && data.priceRange <= 4)) throw new HttpError(400, 'Price range must be 1 to 4');
  if (!Number.isInteger(data.totalSeats) || data.totalSeats < 1 || data.totalSeats > 1000) throw new HttpError(400, 'Capacity must be 1 to 1000');
  if (!data.timeSlots.length || !data.timeSlots.every((t) => /^([01]\d|2[0-3]):[0-5]\d$/.test(t))) {
    throw new HttpError(400, 'Time slots must look like 18:00, 19:30');
  }
  return data;
}

// The photo is uploaded before the form is checked, so remove it if saving fails
const withPhoto = (handler) => wrap(async (req, res, next) => {
  try { await handler(req, res, next); } catch (err) { if (req.file) await cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    throw err; }
});

const mine = (req) => Restaurant.findOne({ owner: req.user._id });

router.get('/restaurant', wrap(async (req, res) => res.json({ restaurant: await mine(req) })));

router.post('/restaurant', upload.single('image'), withPhoto(async (req, res) => {
  if (await mine(req)) throw new HttpError(409, 'You have already registered a restaurant');
  const data = readForm(req.body);
  let slug = slugify(data.name);
  if (await Restaurant.exists({ slug })) slug += `-${Date.now().toString(36)}`;
  if (req.file) data.image = req.file.path;
  const restaurant = await Restaurant.create({ ...data, slug, owner: req.user._id });
  res.status(201).json({ restaurant });
}));

router.put('/restaurant', upload.single('image'), withPhoto(async (req, res) => {
  const restaurant = await mine(req);
  if (!restaurant) throw new HttpError(404, 'Register your restaurant first');
  Object.assign(restaurant, readForm(req.body));
  if (req.file) restaurant.image = req.file.path;
  if (restaurant.status === 'rejected') restaurant.status = 'pending'; // edit and resubmit
  await restaurant.save();
  res.json({ restaurant });
}));

router.get('/bookings', wrap(async (req, res) => {
  const restaurant = await mine(req);
  if (!restaurant) return res.json({ bookings: [] });
  const filter = { restaurant: restaurant._id };
  const date = str(req.query.date);
  if (date && isDate(date)) filter.date = date;
  res.json({ bookings: await Booking.find(filter).sort({ date: -1, time: -1 }).limit(500) });
}));

router.patch('/bookings/:id', wrap(async (req, res) => {
  const status = str(req.body.status);
  if (!['completed', 'cancelled'].includes(status)) throw new HttpError(400, 'Unknown status');
  const restaurant = await mine(req);
  // A visit can only be completed once its seating time has arrived
  if (status === 'completed' && restaurant) {
    const current = await Booking.findOne({ _id: req.params.id, restaurant: restaurant._id, status: 'confirmed' });
    if (current && slotDate(current.date, current.time) > new Date()) {
      throw new HttpError(400, 'You can mark this completed after the seating time');
    }
  }
  const booking = restaurant && await Booking.findOneAndUpdate(
    { _id: req.params.id, restaurant: restaurant._id, status: 'confirmed' }, { status }, { returnDocument: 'after' },
  );
  if (!booking) throw new HttpError(404, 'No open booking found');
  if (status === 'cancelled') await releaseSeats(restaurant._id, booking.date, booking.time, booking.guests);
  res.json({ booking });
}));

export default router;
