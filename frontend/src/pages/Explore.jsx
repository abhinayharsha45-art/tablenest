import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import RestaurantCard from '../components/RestaurantCard.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/axios';
import { CUISINES, price } from '../lib/format';
import * as ui from '../lib/ui';

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [text, setText] = useState({ q: '', city: '' });
  const notify = useToast();
  const query = params.toString();

  useEffect(() => {
    setText({ q: params.get('q') || '', city: params.get('city') || '' });
    const ctrl = new AbortController();
    api.get(`/restaurants?${query}`, { signal: ctrl.signal })
      .then(({ data }) => setList(data.restaurants))
      .catch((e) => !ctrl.signal.aborted && notify(e.message, true));
    return () => ctrl.abort();
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next);
  };
  const picked = (key) => (params.get(key) || '').split(',').filter(Boolean);
  const toggle = (key, value) => {
    const now = picked(key);
    update({ [key]: (now.includes(value) ? now.filter((v) => v !== value) : [...now, value]).join(',') });
  };

  const carry = new URLSearchParams();
  ['date', 'guests'].forEach((k) => params.get(k) && carry.set(k, params.get(k)));

  return (
    <div className={ui.page}>
      <form className="mb-[1.4rem] flex gap-[.6rem] max-[561px]:flex-col" onSubmit={(e) => { e.preventDefault(); update(text); }}>
        <input placeholder="Cuisine or restaurant" aria-label="Cuisine or restaurant" className="!mt-0" value={text.q} onChange={(e) => setText({ ...text, q: e.target.value })} />
        <input placeholder="City or area" aria-label="City or area" className="!mt-0" value={text.city} onChange={(e) => setText({ ...text, city: e.target.value })} />
        <button className={ui.btn}>Search</button>
      </form>
      <div className="grid grid-cols-[240px_1fr] items-start gap-6 max-[861px]:grid-cols-1">
        <aside className={ui.panel}>
          <div className={ui.row}>
            <h3>Filters</h3>
            <button type="button" className="leading-[1.55] text-accent" onClick={() => setParams({})}>Clear all</button>
            <button type="button" className={`${ui.btnGhostSmall} hidden max-[861px]:inline-block`} aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>{showFilters ? 'Hide' : 'Show'}</button>
          </div>
          <div className={`${showFilters ? '' : 'max-[861px]:hidden'}`}>
          <h4>Cuisine</h4>
          {CUISINES.map((c) => (
            <label key={c} className="flex items-center gap-[.55rem] !text-[.95rem] !font-medium !mb-[.35rem]"><input type="checkbox" className="!m-0 !w-auto" checked={picked('cuisine').includes(c)} onChange={() => toggle('cuisine', c)} /> {c}</label>
          ))}
          <h4>Price</h4>
          <div className={ui.group}>
            {[1, 2, 3, 4].map((n) => (
              <button type="button" key={n} className={`${ui.pill} ${ui.pillState(picked('price').includes(String(n)))}`} onClick={() => toggle('price', String(n))}>{price(n)}</button>
            ))}
          </div>
          </div>
        </aside>
        <section>
          <div className={ui.row}>
            <b>{list ? `${list.length} ${list.length === 1 ? 'place' : 'places'} found` : 'Loading…'}</b>
            <label className="!inline-flex items-center gap-2">Sort
              <select className="!m-0 !w-auto" value={params.get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value })}>
                <option value="newest">Newest</option>
                <option value="priceAsc">Price: low to high</option>
                <option value="priceDesc">Price: high to low</option>
              </select>
            </label>
          </div>
          <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-[1.3rem]">{list?.map((r) => <RestaurantCard key={r._id} r={r} query={carry.size ? `?${carry}` : ''} />)}</div>
          {list?.length === 0 && <p className={ui.empty}>Nothing matches yet. Try removing a filter.</p>}
        </section>
      </div>
    </div>
  );
}
