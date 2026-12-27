import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  cuisine: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  chef: { type: String, default: '' },
  image: { type: String, default: '' },
  priceRange: { type: Number, min: 1, max: 4, default: 2 },
  city: { type: String, required: true, trim: true },
  address: { type: String, default: '' },
  totalSeats: { type: Number, min: 1, max: 1000, default: 20 },
  timeSlots: { type: [String], default: ['18:00', '19:00', '20:00', '21:00'] },
  tags: { type: [String], default: [] },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
  featured: { type: Boolean, default: false },
  exclusive: { type: Boolean, default: false },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Restaurant', restaurantSchema);
