import Slot from '../models/Slot.js';
import { HttpError } from './helpers.js';

// Adds guests to a slot only if they still fit. The check and the update happen in one step.
async function reserveSeats(restaurant, date, time, guests) {
  const full = new HttpError(409, 'Not enough seats left for that time');
  if (guests > restaurant.totalSeats) throw full;
  const key = { restaurant: restaurant._id, date, time };
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await Slot.findOneAndUpdate(
        { ...key, booked: { $lte: restaurant.totalSeats - guests } },
        { $inc: { booked: guests } },
        { upsert: true, returnDocument: 'after' },
      );
      return;
    } catch (err) {
      if (err.code !== 11000) throw err; // duplicate key: the row exists, so retry once
    }
  }
  throw full;
}

const releaseSeats = (restaurant, date, time, guests) =>
  Slot.updateOne({ restaurant, date, time }, { $inc: { booked: -guests } });

export { reserveSeats, releaseSeats };
