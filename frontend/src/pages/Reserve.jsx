import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios';
import { FALLBACK, prettyDate, prettyTime } from '../lib/format';
import * as ui from '../lib/ui';

export default function Reserve() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const [r, setR] = useState(null);
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone || '', occasion: '', requests: '' });
  const [done, setDone] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const date = params.get('date');
  const time = params.get('time');
  const guests = Number(params.get('guests'));

  useEffect(() => { api.get(`/restaurants/${slug}`).then(({ data }) => setR(data.restaurant)).catch((e) => setError(e.message)); }, [slug]);

  if (!date || !time || !guests) return <div className={ui.emptyPage}><h2>Pick a date and time first</h2><Link className={`${ui.btn} mt-4`} to={`/place/${slug}`}>Back</Link></div>;
  if (!r) return <div className={ui.emptyPage}>{error || 'Loading…'}</div>;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const { data } = await api.post('/bookings', { ...form, slug, date, time, guests });
      setDone(data.booking);
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <div className={`${ui.page} mt-6 grid grid-cols-[340px_1fr] items-start gap-8 max-[861px]:grid-cols-1`}>
      <aside className={ui.panel}>
        <img className={ui.summaryImg} src={r.image || FALLBACK} alt="" />
        <h3>{r.name}</h3>
        <p className={ui.muted}>{r.address || r.city}</p>
        <p>📅 {prettyDate(date)}<br />🕒 {prettyTime(time)}<br />👥 {guests} {guests === 1 ? 'guest' : 'guests'}</p>
        <p className="my-[.8rem] rounded-xl bg-[#fdebdc] px-4 py-[.8rem]">Plans change? Cancel free from My Tables any time before your seating.</p>
        <Link to={`/place/${slug}`}>← Change date or time</Link>
      </aside>
      <form className={ui.panel} onSubmit={submit}>
        <h2>Who&apos;s coming?</h2>
        <label>Full name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Phone<input required value={form.phone} onChange={set('phone')} /></label>
        <label>Special occasion
          <select value={form.occasion} onChange={set('occasion')}>
            <option value="">None</option>
            {['Birthday', 'Anniversary', 'Date night', 'Business meal', 'Celebration'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label>Anything we should know?<textarea rows="3" maxLength="500" value={form.requests} onChange={set('requests')} placeholder="Allergies, seating wishes…" /></label>
        {error && <p className={ui.errorText}>{error}</p>}
        <button className={`${ui.btnAccent} ${ui.block}`} disabled={busy}>{busy ? 'Booking…' : 'Confirm reservation'}</button>
      </form>
      {done && (
        <div className={ui.overlay}>
          <div className={`${ui.modal} text-center`} role="dialog" aria-modal="true">
            <div className="mx-auto grid size-16 place-items-center rounded-full bg-brand text-[2rem] text-white">✓</div>
            <h2>You&apos;re booked!</h2>
            <p>{r.name} · {prettyDate(done.date)} at {prettyTime(done.time)}</p>
            <p>Booking code <b>{done.code}</b></p>
            <Link to="/my-tables" className={`${ui.btn} ${ui.block}`}>See my tables</Link>
          </div>
        </div>
      )}
    </div>
  );
}
