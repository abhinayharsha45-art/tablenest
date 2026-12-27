import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/axios';
import { FALLBACK, prettyDate, prettyTime } from '../lib/format';
import * as ui from '../lib/ui';

export default function MyTables() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('upcoming');
  const notify = useToast();
  const load = useCallback(() => api.get('/bookings/mine').then((res) => setData(res.data)).catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this reservation?')) return;
    try { await api.patch(`/bookings/${id}/cancel`); notify('Reservation cancelled'); load(); } catch (e) { notify(e.message, true); }
  };

  if (!data) return <div className={ui.emptyPage}>Loading…</div>;
  const rows = data[tab];
  // a confirmed booking whose time has gone by shows as "past"
  const label = (b) => (tab === 'history' && b.status === 'confirmed' ? 'past' : b.status);

  return (
    <div className={ui.narrow}>
      <h1>My Tables</h1>
      <div className={ui.tabs}>
        <button type="button" className={ui.tab(tab === 'upcoming')} onClick={() => setTab('upcoming')}>Upcoming ({data.upcoming.length})</button>
        <button type="button" className={ui.tab(tab === 'history')} onClick={() => setTab('history')}>History ({data.history.length})</button>
      </div>
      {rows.map((b) => (
        <article key={b._id} className={`${ui.panel} grid grid-cols-[120px_1fr_auto] items-center gap-4 max-[561px]:grid-cols-1`}>
          <img src={b.restaurant?.image || FALLBACK} alt="" className="h-[90px] w-[120px] rounded-xl object-cover" />
          <div>
            <h3>{b.restaurant ? <Link to={`/place/${b.restaurant.slug}`}>{b.restaurant.name}</Link> : 'Restaurant removed'}</h3>
            <p>{prettyDate(b.date)} · {prettyTime(b.time)} · {b.guests} {b.guests === 1 ? 'guest' : 'guests'}</p>
            <small className={ui.muted}>{b.code}{b.occasion && ` · ${b.occasion}`}</small>
          </div>
          <div className={ui.group}>
            <span className={ui.statusBadge(b.status)}>{label(b)}</span>
            {tab === 'upcoming' && <button type="button" className={ui.btnGhostSmall} onClick={() => cancel(b._id)}>Cancel</button>}
          </div>
        </article>
      ))}
      {rows.length === 0 && <p className={ui.empty}>Nothing here yet. <Link to="/explore">Find a table →</Link></p>}
    </div>
  );
}
