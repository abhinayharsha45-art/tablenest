import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { HttpError, wrap } from '../utils/helpers.js';

export const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

// Lets a request through only with a valid token, and attaches the user as req.user
export const protect = wrap(async (req, res, next) => {
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  let payload;
  try { payload = jwt.verify(token, process.env.JWT_SECRET); } catch { throw new HttpError(401, 'Please sign in to continue'); }
  req.user = await User.findById(payload.id);
  if (!req.user) throw new HttpError(401, 'Please sign in to continue');
  next();
});

// Use after protect: allow('admin') or allow('owner')
export const allow = (...roles) => (req, res, next) => (
  roles.includes(req.user.role) ? next() : next(new HttpError(403, 'You do not have access to this'))
);
