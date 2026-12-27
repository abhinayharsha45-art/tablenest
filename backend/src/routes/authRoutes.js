import express from 'express';
const router = express.Router();
import { rateLimit } from 'express-rate-limit';
import User from '../models/User.js';
import { HttpError, wrap, str, isEmail } from '../utils/helpers.js';
import { generateToken, protect } from '../middleware/auth.js';

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts, try again later' } });
// What the website keeps after signup or login
const session = (u) => ({ _id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role, token: generateToken(u.id) });

router.post('/signup', limiter, wrap(async (req, res) => {
  const name = str(req.body.name, 80);
  const email = str(req.body.email).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!name || !isEmail(email)) throw new HttpError(400, 'Enter your name and a valid email');
  if (password.length < 8) throw new HttpError(400, 'Password needs at least 8 characters');
  if (await User.exists({ email })) throw new HttpError(409, 'An account with this email already exists');
  const user = await User.create({
    name, email, phone: str(req.body.phone, 20),
    password, // hashed by the User model before saving
    role: req.body.asOwner === true ? 'owner' : 'customer', // admin can never be self-assigned
  });
  res.status(201).json(session(user));
}));

router.post('/login', limiter, wrap(async (req, res) => {
  const email = str(req.body.email).toLowerCase();
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(String(req.body.password || '')))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json(session(user));
}));

export default router;
