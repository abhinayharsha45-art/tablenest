import { Link } from 'react-router-dom';
import { FALLBACK, price } from '../lib/format';
import * as ui from '../lib/ui';

export default function RestaurantCard({ r, query = '' }) {
  const to = `/place/${r.slug}${query}`;
  return (
    <article className="overflow-hidden rounded-panel border border-line bg-card transition-transform duration-200 hover:-translate-y-1">
      <Link to={to} className="group relative block overflow-hidden">
        <img src={r.image || FALLBACK} alt={r.name} loading="lazy" className="h-[220px] w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        <span className="absolute top-[.8rem] left-[.8rem] flex gap-[.4rem]">
          {r.exclusive && <em className="rounded-full px-[.7rem] py-[.15rem] text-[.75rem] font-semibold not-italic text-white bg-ink">Members pick</em>}
          {r.featured && <em className="rounded-full px-[.7rem] py-[.15rem] text-[.75rem] font-semibold not-italic text-white bg-accent">Trending</em>}
        </span>
      </Link>
      <div className="px-[1.2rem] pt-4 pb-[1.2rem]">
        <div className={ui.row}><small className={ui.eyebrow}>{r.cuisine}</small><small>{price(r.priceRange)} · {r.rating ? `★ ${r.rating.toFixed(1)}` : 'New'}</small></div>
        <h3 className="my-[.35rem]"><Link to={to} className="text-ink">{r.name}</Link></h3>
        <p className={ui.muted}>📍 {r.city}</p>
        <Link to={to} className={`${ui.btnGhostSmall} mt-[.8rem]`}>See open times</Link>
      </div>
    </article>
  );
}
