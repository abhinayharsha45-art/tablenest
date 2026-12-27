import { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/axios';
import { FALLBACK, PARTY, price, prettyDate, prettyTime, today } from '../lib/format';
import * as ui from '../lib/ui';

export default function Restaurant() {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [guests, setGuests] = useState(Number(params.get('guests')) || 2);
  const [date, setDate] = useState(params.get('date') || today());
  const [time, setTime] = useState('');
  const [slots, setSlots] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { setData(null); api.get(`/restaurants/${slug}`).then((res) => setData(res.data)).catch((e) => setError(e.message)); }, [slug]);
  useEffect(() => {
    setSlots(null); setTime('');
    if (!date) return undefined;
    const ctrl = new AbortController();
    api.get(`/restaurants/${slug}/availability`, { params: { date }, signal: ctrl.signal })
      .then((res) => setSlots(res.data.slots)).catch(() => !ctrl.signal.aborted && setSlots([]));
    return () => ctrl.abort();
  }, [slug, date]);

  if (error) return <div className={ui.emptyPage}><h2>{error}</h2></div>;
  if (!data) return <div className={ui.emptyPage}>Loading…</div>;
  const { restaurant: r, reviews } = data;
  const chosen = slots?.find((s) => s.time === time);
  const canBook = chosen && chosen.seatsLeft >= guests;

  const go = () => {
    // Visitors log in first and are then brought back to this page
    if (!user) return navigate('/login', { state: { from: `/place/${slug}?${new URLSearchParams({ date, guests })}` } });
    return navigate(`/reserve/${slug}?${new URLSearchParams({ date, time, guests })}`);
  };

  return (
    <div className={ui.page}>
      <div className="relative overflow-hidden rounded-[32px] bg-ink text-white">
        <img src={r.image || FALLBACK} alt={r.name} className="h-[360px] w-full object-cover opacity-75" />
        <div className="absolute right-4 bottom-6 left-8 [text-shadow:0_2px_12px_rgba(0,0,0,.6)]">
          <span className="rounded-full bg-accent px-[.7rem] py-[.15rem] text-[.75rem] font-semibold">{r.cuisine}</span> {r.exclusive && <span className="rounded-full bg-ink px-[.7rem] py-[.15rem] text-[.75rem] font-semibold">Members pick</span>}
          <h1 className="my-[.4rem]">{r.name}</h1>
          <p>{r.rating ? `★ ${r.rating.toFixed(1)} · ${r.reviewCount} reviews` : 'New on TableNest'} · {price(r.priceRange)}</p>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-[1fr_360px] items-start gap-8 max-[861px]:grid-cols-1">
        <div>
          <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-[.8rem]">
            {r.chef && <div className="rounded-panel border border-line bg-card p-4"><small className="block text-muted capitalize">Chef</small><b className="block">{r.chef}</b></div>}
            <div className="rounded-panel border border-line bg-card p-4"><small className="block text-muted capitalize">Cuisine</small><b className="block">{r.cuisine}</b></div>
            <div className="rounded-panel border border-line bg-card p-4"><small className="block text-muted capitalize">Seatings</small><b className="block">{prettyTime(r.timeSlots[0])} – {prettyTime(r.timeSlots.at(-1))}</b></div>
          </div>
          <h2>About</h2>
          <p>{r.description}</p>
          <p className={ui.muted}>📍 {r.address || r.city}</p>
          {reviews.length > 0 && <h2>Diner stories</h2>}
          {reviews.map((v) => (
            <blockquote key={v._id} className={ui.panel}>
              <div className={ui.row}><b>{v.name}</b><small>{'★'.repeat(v.rating)} · {prettyDate(v.visitedOn)}</small></div>
              <p>{v.text}</p>
            </blockquote>
          ))}
        </div>
        <aside className={`${ui.panel} sticky top-20 max-[861px]:static`}>
          <h3 className="mb-[.8rem]">Reserve a table</h3>
          <label>Party size<select value={guests} onChange={(e) => setGuests(Number(e.target.value))}>{PARTY.map((n) => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</select></label>
          <label>Date<input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <h4>Open times</h4>
          <div className={ui.group}>
            {slots?.map((s) => (
              <button type="button" key={s.time} disabled={s.seatsLeft < guests} className={`${ui.pill} ${ui.pillState(time === s.time)}`} onClick={() => setTime(s.time)}>
                {prettyTime(s.time)}<small className="block text-[.72rem] font-normal opacity-75">{s.seatsLeft < guests ? 'Full' : `${s.seatsLeft} left`}</small>
              </button>
            ))}
          </div>
          {slots?.length === 0 && <p className={ui.muted}>No times left on this date.</p>}
          <button type="button" className={`${ui.btnAccent} ${ui.block}`} disabled={Boolean(user) && !canBook} onClick={go}>{user ? 'Reserve now' : 'Sign in to reserve'}</button>
          <small className={ui.muted}>No booking fee. Free cancellation before your seating time.</small>
        </aside>
      </div>
    </div>
  );
}
