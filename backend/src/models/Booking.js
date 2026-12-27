import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  guests: { type: Number, required: true, min: 1, max: 20 },
  name: String,
  email: String,
  phone: String,
  occasion: { type: String, default: '' },
  requests: { type: String, default: '', maxlength: 500 },
  status: { type: String, enum: ['confirmed', 'completed', 'cancelled'], default: 'confirmed' },
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);
