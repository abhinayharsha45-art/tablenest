import { Link } from 'react-router-dom';
import * as ui from '../lib/ui';

export default function Footer() {
  return (
    <footer className="bg-ink pt-10 pb-4 text-[#dfe8e4]">
      <div className={`${ui.wrap} grid grid-cols-[2fr_1fr_1fr] gap-6 max-[861px]:grid-cols-1`}>
        <div><b className={`${ui.logo} text-white`}>🪺 TableNest</b><p>Good tables, booked in seconds.</p></div>
        <div><h4>Discover</h4><Link to="/explore" className="text-[#dfe8e4] block">All restaurants</Link><Link to="/my-tables" className="text-[#dfe8e4] block">My tables</Link></div>
        <div><h4>For restaurants</h4><Link to="/partner" className="text-[#dfe8e4] block">Partner Hub</Link></div>
      </div>
      <p className={`${ui.wrap} mt-8 text-[.8rem] opacity-70`}>© {new Date().getFullYear()} TableNest</p>
    </footer>
  );
}
