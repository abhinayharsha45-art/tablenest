import multer from 'multer';
import { storage } from '../config/cloudinary.js';
import { HttpError } from '../utils/helpers.js';

const TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (req, file, cb) => (TYPES.includes(file.mimetype) ? cb(null, true) : cb(new HttpError(400, 'Use a JPG, PNG or WebP image'))),
});

export default upload;
