import User from '../models/User.js';
import Restaurant from '../models/Restaurant.js';
import Review from '../models/Review.js';

// name, slug, cuisine, city, address, chef, price, seats, featured, exclusive, description
const PLACES = [
  ['Saffron Courtyard', 'saffron-courtyard', 'Indian', 'Bengaluru', '12 Lavelle Road, Bengaluru', 'Meera Iyer', 3, 40, true, false, 'Slow-cooked regional classics served around an open brick courtyard with a tandoor at its heart.'],
  ['Koi & Cedar', 'koi-and-cedar', 'Japanese', 'Mumbai', '8 Pali Hill, Bandra West, Mumbai', 'Haruto Mori', 4, 16, true, true, 'A quiet cedar counter where the chef serves a seasonal omakase, one piece at a time.'],
  ['Olive Lantern', 'olive-lantern', 'Italian', 'Hyderabad', '45 Jubilee Hills, Hyderabad', 'Marco Bianchi', 2, 36, true, false, 'Hand-rolled pasta, wood-fired pizza and a lantern-lit terrace for long evenings.'],
  ['The Ember Room', 'the-ember-room', 'Steakhouse', 'Delhi', '3 Mehar Chand Market, New Delhi', 'Kabir Anand', 4, 30, false, true, 'Cuts aged in house and finished over charcoal, with smoked sides to share.'],
  ['Maison Fig', 'maison-fig', 'French', 'Pune', '21 Koregaon Park, Pune', 'Camille Laurent', 3, 24, false, false, 'A neighbourhood bistro with daily tarts, confit and a short, thoughtful menu.'],
  ['Green Terrace', 'green-terrace', 'Vegetarian', 'Chennai', '17 Khader Nawaz Khan Road, Chennai', 'Ananya Rao', 1, 48, false, false, 'Plant-forward plates from local farms on a breezy rooftop garden.'],
];

// Sample photos (free to use, from unsplash.com) live in frontend/public/photos
const photo = (slug) => `/photos/${slug}.jpg`;

// Point sample restaurants at the stored photos; photos uploaded by owners are left alone
async function upgradeArtwork() {
  for (const [, slug] of PLACES) {
    await Restaurant.updateOne({ slug, image: { $regex: '^(/art/|https://images\\.unsplash\\.com/)' } }, { image: photo(slug) });
  }
}

async function account(name, email, role, password) {
  return (await User.findOne({ email })) || User.create({ name, email, role, phone: '9000000000', password });
}

export default async function seed() {
  if (await Restaurant.exists({})) return upgradeArtwork();
  const password = process.env.DEMO_PASSWORD || 'demo12345';
  await account('Demo Admin', 'admin@tablenest.test', 'admin', password);
  await account('Demo Guest', 'guest@tablenest.test', 'customer', password);

  for (const [i, p] of PLACES.entries()) {
    const [name, slug, cuisine, city, address, chef, priceRange, totalSeats, featured, exclusive, description] = p;
    const owner = await account(`${name} Manager`, i === 0 ? 'owner@tablenest.test' : `owner${i + 1}@tablenest.test`, 'owner', password);
    const restaurant = await Restaurant.create({
      owner: owner._id, name, slug, cuisine, city, address, chef, priceRange, totalSeats, featured, exclusive, description,
      image: photo(slug), status: 'approved', rating: 4.8 - (i % 3) * 0.1, reviewCount: 3,
      timeSlots: ['12:30', '13:30', '19:00', '20:00', '21:00'], tags: [cuisine],
    });
    await Review.create([
      ['Riya S.', 'Warm service and every dish arrived at just the right time.', 5, '2026-11-14'],
      ['Arjun K.', 'Booked for an anniversary and they made it feel special.', 5, '2026-10-30'],
      ['Neha P.', 'Loved the room and the food. We will be back.', 4, '2026-10-02'],
    ].map(([n, text, rating, visitedOn]) => ({ restaurant: restaurant._id, name: n, text, rating, visitedOn })));
  }
  console.log('Sample data loaded. Demo accounts are listed in README.md');
};
