import mongoose from 'mongoose';

// One row per restaurant/date/time, so two people can't take the last seats at once.
const slotSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  date: String,
  time: String,
  booked: { type: Number, default: 0 },
});
slotSchema.index({ restaurant: 1, date: 1, time: 1 }, { unique: true });
export default mongoose.model('Slot', slotSchema);
