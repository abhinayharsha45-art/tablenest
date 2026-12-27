import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/axios';
import { FALLBACK, prettyDate, prettyTime } from '../lib/format';
import * as ui from '../lib/ui';

const BLANK = { name: '', cuisine: '', chef: '', description: '', city: '', address: '', priceRange: 2, totalSeats: 20, tags: '', timeSlots: '12:30, 13:30, 19:00, 20:00' };
const NOTES = {
  pending: 'Waiting for admin approval. Diners can’t see your restaurant yet.',
  approved: 'Your restaurant is live.',
  rejected: 'Your request was declined. Edit the details and save to send it again.',
  suspended: 'Your restaurant is suspended and hidden from diners. Contact the platform admin.',
};

function ProfileForm({ restaurant, onSaved }) {
  const notify = useToast();
  const [form, setForm] = useState(() => (restaurant
    ? Object.fromEntries(Object.keys(BLANK).map((k) => [k, Array.isArray(restaurant[k]) ? restaurant[k].join(', ') : restaurant[k] ?? '']))
    : BLANK));
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const field = (k, label, props = {}) => (
    <label className={props.wide ? 'col-span-full' : ''}>{label}
      {props.rows
        ? <textarea rows={props.rows} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />
        : <input type={props.type || 'text'} min={props.min} max={props.max} required={props.required} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} />}
    </label>
  );

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = new FormData();
    Object.entries(form).forEach(([k, v]) => body.append(k, v));
    if (file) body.append('image', file);
    try {
      const { data } = await api[restaurant ? 'put' : 'post']('/owner/restaurant', body);
      notify(restaurant ? 'Profile saved' : 'Sent for approval');
      onSaved(data.restaurant);
    } catch (err) { notify(err.message, true); }
    setBusy(false);
  };

  return (
    <form className={`${ui.panel} grid grid-cols-2 gap-x-4 max-[561px]:grid-cols-1`} onSubmit={submit}>
      {field('name', 'Restaurant name', { required: true })}
      {field('cuisine', 'Cuisine', { required: true })}
      {field('chef', 'Head chef')}
      {field('city', 'City', { required: true })}
      {field('address', 'Address', { wide: true })}
      {field('description', 'Description', { wide: true, rows: 4 })}
      {field('priceRange', 'Price range (1–4)', { type: 'number', min: 1, max: 4, required: true })}
      {field('totalSeats', 'Seats per time slot', { type: 'number', min: 1, max: 1000, required: true })}
      {field('timeSlots', 'Time slots (24h, comma separated)', { wide: true, required: true })}
      {field('tags', 'Tags (comma separated)', { wide: true })}
      <label className="col-span-full">Photo (JPG, PNG or WebP, up to 4 MB)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0])} /></label>
      {restaurant?.image && <img className={ui.summaryImg} src={restaurant.image || FALLBACK} alt="Current" />}
      <button className={`${ui.btn} col-span-full`} disabled={busy}>{restaurant ? 'Save changes' : 'Register restaurant'}</button>
    </form>
  );
}

// True once the booked date and time have arrived
const started = (b) => new Date(`${b.date}T${b.time}:00`) <= new Date();

function Bookings() {
  const [rows, setRows] = useState([]);
  const [date, setDate] = useState('');
  const notify = useToast();
  const load = useCallback(() => api.get('/owner/bookings', { params: date ? { date } : {} }).then(({ data }) => setRows(data.bookings)).catch((e) => notify(e.message, true)), [date, notify]);
  useEffect(() => { load(); }, [load]);

  const update = async (id, status) => {
    if (status === 'cancelled' && !window.confirm('Cancel this guest’s booking?')) return;
    try { await api.patch(`/owner/bookings/${id}`, { status }); notify(`Marked ${status}`); load(); } catch (e) { notify(e.message, true); }
  };
  const open = rows.filter((b) => b.status === 'confirmed');

  return (
    <>
      <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-[.8rem]">
        <div className="rounded-panel border border-line bg-card p-[1.3rem]"><b className="font-display text-[2rem]">{rows.length}</b><small className="block text-muted capitalize">Bookings</small></div>
        <div className="rounded-panel border border-line bg-card p-[1.3rem]"><b className="font-display text-[2rem]">{open.length}</b><small className="block text-muted capitalize">Open</small></div>
        <div className="rounded-panel border border-line bg-card p-[1.3rem]"><b className="font-display text-[2rem]">{open.reduce((n, b) => n + b.guests, 0)}</b><small className="block text-muted capitalize">Guests expected</small></div>
      </div>
      <label className="!inline-flex items-center gap-2">Filter by date <input type="date" className="!m-0 !w-auto" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <div className={`${ui.panel} mt-4 overflow-x-auto`}>
        <table className="w-full border-collapse text-[.9rem]">
          <thead><tr>{['Guest', 'When', 'Party', 'Notes', 'Status', ''].map((h) => <th key={h} className="border-b border-line px-2 py-[.7rem] text-left">{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b._id}>
                <td className="border-b border-line px-2 py-[.7rem] align-top"><b>{b.name}</b><br /><small>{b.phone}<br />{b.email}</small></td>
                <td className="border-b border-line px-2 py-[.7rem] align-top">{prettyDate(b.date)}<br />{prettyTime(b.time)}</td>
                <td className="border-b border-line px-2 py-[.7rem] align-top">{b.guests}</td>
                <td className="border-b border-line px-2 py-[.7rem] align-top"><small>{b.occasion}<br />{b.requests}</small></td>
                <td className="border-b border-line px-2 py-[.7rem] align-top"><span className={ui.statusBadge(b.status)}>{b.status}</span></td>
                <td className="border-b border-line px-2 py-[.7rem] align-top">{b.status === 'confirmed' && (
                  <div className={ui.group}>
                    <button type="button" className={ui.btnSmall} disabled={!started(b)} title={started(b) ? undefined : 'Available after the seating time'} onClick={() => update(b._id, 'completed')}>Complete</button>
                    <button type="button" className={ui.btnGhostSmall} onClick={() => update(b._id, 'cancelled')}>Cancel</button>
                  </div>
                )}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className={ui.empty}>No bookings yet.</p>}
      </div>
    </>
  );
}

export default function PartnerHub() {
  const [restaurant, setRestaurant] = useState(undefined);
  const [tab, setTab] = useState('bookings');
  const notify = useToast();
  useEffect(() => { api.get('/owner/restaurant').then(({ data }) => setRestaurant(data.restaurant)).catch((e) => notify(e.message, true)); }, [notify]);

  if (restaurant === undefined) return <div className={ui.emptyPage}>Loading…</div>;
  if (!restaurant) {
    return <div className={ui.narrow}><h1>List your restaurant</h1><p className={ui.muted}>Fill this in once. An admin reviews it before it goes live.</p><ProfileForm onSaved={setRestaurant} /></div>;
  }
  return (
    <div className={ui.page}>
      <h1>{restaurant.name}</h1>
      <p className={`my-[.8rem] rounded-xl px-4 py-[.8rem] ${restaurant.status === 'approved' ? 'bg-[#dff1e6]' : 'bg-[#fdebdc]'}`}>{NOTES[restaurant.status]}</p>
      <div className={ui.tabs}>
        <button type="button" className={ui.tab(tab === 'bookings')} onClick={() => setTab('bookings')}>Bookings</button>
        <button type="button" className={ui.tab(tab === 'profile')} onClick={() => setTab('profile')}>Restaurant profile</button>
      </div>
      {tab === 'bookings' ? <Bookings /> : <ProfileForm restaurant={restaurant} onSaved={setRestaurant} />}
    </div>
  );
}
