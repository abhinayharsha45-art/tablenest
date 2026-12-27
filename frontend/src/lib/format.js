export const price = (n) => '₹'.repeat(n || 1);
export const prettyTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};
export const prettyDate = (d) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
export const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
export const PARTY = [1, 2, 4, 6, 8];
export const CUISINES = ['Indian', 'Italian', 'Japanese', 'French', 'Steakhouse', 'Vegetarian'];
export const FALLBACK = '/art/default.svg';
