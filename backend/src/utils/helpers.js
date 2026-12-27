class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const str = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

// "YYYY-MM-DD" + "HH:mm" in the server's local time
const slotDate = (date, time) => new Date(`${date}T${time}:00`);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(`${s}T00:00:00`).getTime());

export { HttpError, wrap, str, escapeRegex, isEmail, slotDate, isDate };
