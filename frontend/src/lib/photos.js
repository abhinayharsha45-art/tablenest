// Free-to-use photos from unsplash.com, stored in frontend/public/photos
const photo = (name) => `/photos/${name}.jpg`;

export const HERO = photo('hero');
export const CLUB = photo('club');

export const CUISINE_PHOTOS = {
  Indian: photo('saffron-courtyard'),
  Japanese: photo('koi-and-cedar'),
  Italian: photo('olive-lantern'),
  Steakhouse: photo('steakhouse'),
  French: photo('maison-fig'),
  Vegetarian: photo('green-terrace'),
};
