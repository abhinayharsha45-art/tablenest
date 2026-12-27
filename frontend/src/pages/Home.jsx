import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/axios';
import { CUISINES, PARTY, today } from '../lib/format';
import { CLUB, CUISINE_PHOTOS, HERO } from '../lib/photos';
import * as ui from '../lib/ui';

export default function Home() {
  const [search, setSearch] = useState({ q: '', city: '', date: '', guests: '2' });
  const [trending, setTrending] = useState([]);
  const [email, setEmail] = useState('');
  const notify = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { api.get('/restaurants', { params: { featured: 1 } }).then(({ data }) => setTrending(data.restaurants.slice(0, 3))).catch((e) => notify(e.message, true)); }, [notify]);

  const set = (k) => (e) => setSearch({ ...search, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    navigate(`/explore?${new URLSearchParams(Object.entries(search).filter(([, v]) => v))}`);
  };
  const subscribe = async (e) => {
    e.preventDefault();
    try { notify((await api.post('/subscribe', { email })).data.message); setEmail(''); } catch (err) { notify(err.message, true); }
  };

  return (
    <>
      <section className="bg-cover bg-center px-4 py-20 text-center text-white max-[561px]:py-10" style={{ backgroundImage: `linear-gradient(rgba(10,24,22,.55), rgba(10,24,22,.7)), url(${HERO})` }}>
        <small className={ui.eyebrow}>Dinner plans, sorted</small>
        <h1 className="text-white">Your table is <span className="text-[#ffd2a8]">waiting.</span></h1>
        <p>Find a restaurant you love, check real seat availability and book it in under a minute.</p>
        <form className="mx-auto mt-8 grid max-w-[1000px] grid-cols-[1.5fr_1fr_1fr_1fr_auto] items-end gap-x-[.8rem] rounded-[28px] bg-card p-[1.3rem] text-left text-ink shadow-[0_30px_60px_-20px_rgba(0,0,0,.5)] max-[861px]:grid-cols-2 max-[561px]:grid-cols-1" onSubmit={submit}>
          <label>What are you craving?<input placeholder="Cuisine or restaurant" value={search.q} onChange={set('q')} /></label>
          <label>Where<input placeholder="City or area" value={search.city} onChange={set('city')} /></label>
          <label>When<input type="date" min={today()} value={search.date} onChange={set('date')} /></label>
          <label>Guests<select value={search.guests} onChange={set('guests')}>{PARTY.map((n) => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</select></label>
          <button className={`${ui.btn} mb-[.9rem] max-[861px]:col-span-full`}>Find tables</button>
        </form>
      </section>

      <section className={ui.wrap}>
        <h2>Pick a flavour</h2>
        <div className="grid grid-cols-6 gap-4 max-[861px]:grid-cols-3 max-[561px]:grid-cols-2">
          {CUISINES.map((c) => (
            <Link key={c} to={`/explore?cuisine=${c}`} className="group relative block h-[170px] overflow-hidden rounded-[24px] bg-brand">
              <img src={CUISINE_PHOTOS[c]} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute inset-0 flex items-end bg-linear-to-t from-black/70 to-transparent p-4 font-semibold text-white">{c}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className={ui.wrap}>
        <div className={ui.row}><h2>Trending this week</h2><Link to="/explore">View all →</Link></div>
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(290px,1fr))] gap-[1.3rem]">{trending.map((r) => <RestaurantCard key={r._id} r={r} />)}</div>
      </section>

      <section className={ui.wrap}>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[32px] bg-brand bg-cover bg-center p-10 text-white max-[561px]:p-6" style={{ backgroundImage: `linear-gradient(90deg, rgba(10,32,28,.92), rgba(10,32,28,.55)), url(${CLUB})` }}>
          <div>
            <small className={ui.eyebrow}>Nest Club</small>
            <h2 className="my-[.4rem]">A seat at the chef&apos;s table</h2>
            <p>Members hear first about tasting nights, new openings and weekend tables.</p>
          </div>
          {!user && <Link to="/signup" className={`${ui.btnAccent} !text-white`}>Join free</Link>}
        </div>
      </section>

      <section className={`${ui.wrap} pt-8 pb-12 text-center`}>
        <h2>Fresh tables in your inbox</h2>
        <form onSubmit={subscribe} className="mx-auto flex max-w-[460px] gap-[.6rem]">
          <input type="email" required placeholder="you@example.com" aria-label="Email" className="!mt-0" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className={ui.btn}>Subscribe</button>
        </form>
      </section>
    </>
  );
}
