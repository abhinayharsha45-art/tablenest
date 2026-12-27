import { useCallback, useEffect, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/axios';
import * as ui from '../lib/ui';

function Bars({ title, data }) {
  const max = Math.max(1, ...data.map(([, n]) => n));
  return (
    <div className={ui.panel}>
      <h3>{title}</h3>
      {data.map(([label, n]) => (
        <div key={label} className="mt-[.6rem] grid grid-cols-[130px_1fr_2.5rem] items-center gap-[.6rem] text-[.88rem] capitalize"><span>{label}</span><i className="block h-[10px] min-w-[2px] rounded-[9px] bg-accent" style={{ width: `${(n / max) * 100}%` }} /><b>{n}</b></div>
      ))}
      {data.length === 0 && <p className={ui.muted}>No data yet.</p>}
    </div>
  );
}

export default function ControlRoom() {
  const [tab, setTab] = useState('pending');
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState(null);
  const notify = useToast();

  const load = useCallback(() => Promise.all([api.get('/admin/restaurants'), api.get('/admin/stats')])
    .then(([a, b]) => { setRows(a.data.restaurants); setStats(b.data); })
    .catch((e) => notify(e.message, true)), [notify]);
  useEffect(() => { load(); }, [load]);

  const move = async (id, status) => {
    try { await api.patch(`/admin/restaurants/${id}`, { status }); notify(`Restaurant ${status}`); load(); } catch (e) { notify(e.message, true); }
  };
  const pending = rows.filter((r) => r.status === 'pending');
  const listed = rows.filter((r) => r.status !== 'pending');
  const act = (r, status, label, ghost) => <button type="button" className={ghost ? ui.btnGhostSmall : ui.btnSmall} onClick={() => move(r._id, status)}>{label}</button>;

  return (
    <div className={ui.page}>
      <h1>Control Room</h1>
      <div className={ui.tabs}>
        {[['pending', `Requests (${pending.length})`], ['listed', `Restaurants (${listed.length})`], ['stats', 'Analytics']].map(([k, label]) => (
          <button type="button" key={k} className={ui.tab(tab === k)} onClick={() => setTab(k)}>{label}</button>
        ))}
      </div>
      {tab !== 'stats' && (tab === 'pending' ? pending : listed).map((r) => (
        <article key={r._id} className={`${ui.panel} ${ui.row}`}>
          <div>
            <h3>{r.name} <span className={ui.statusBadge(r.status)}>{r.status}</span></h3>
            <p className={ui.muted}>{r.cuisine} · {r.city} · {r.totalSeats} seats · {r.owner?.name} ({r.owner?.email})</p>
            {tab === 'pending' && <p>{r.description}</p>}
          </div>
          <div className={ui.group}>
            {r.status === 'pending' && <>{act(r, 'approved', 'Approve')}{act(r, 'rejected', 'Reject', true)}</>}
            {r.status === 'approved' && act(r, 'suspended', 'Suspend', true)}
            {['suspended', 'rejected'].includes(r.status) && act(r, 'approved', 'Restore')}
          </div>
        </article>
      ))}
      {tab === 'pending' && pending.length === 0 && <p className={ui.empty}>No requests waiting.</p>}
      {tab === 'stats' && stats && (
        <>
          <div className="mb-4 grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] gap-[.8rem]">
            {Object.entries(stats.totals).map(([k, v]) => <div key={k} className="rounded-panel border border-line bg-card p-[1.3rem]"><b className="font-display text-[2rem]">{v}</b><small className="block text-muted capitalize">{k}</small></div>)}
          </div>
          <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-[1.3rem]">
            <Bars title="Bookings by status" data={Object.entries(stats.bookingsByStatus)} />
            <Bars title="Restaurants by status" data={Object.entries(stats.restaurantsByStatus)} />
            <Bars title="Users by role" data={Object.entries(stats.usersByRole)} />
            <Bars title="Most booked" data={stats.top.map((t) => [t.name, t.bookings])} />
          </div>
        </>
      )}
    </div>
  );
}
