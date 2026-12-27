import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true, index: true },
  name: String,
  text: String,
  rating: { type: Number, min: 1, max: 5 },
  visitedOn: String,
}, { timestamps: true });

export default mongoose.model('Review', reviewSchema);
