import { startTransition } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import * as ui from '../lib/ui';

const navClass = ({ isActive }) => `rounded-full px-[.9rem] py-[.35rem] font-medium ${isActive ? 'bg-ink text-white' : 'text-ink'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // Both updates happen together, so a protected page doesn't send us to /login and remember itself
  const signOut = () => startTransition(() => { navigate('/'); logout(); });
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-cream/95 backdrop-blur-sm max-[561px]:static">
      <div className={`${ui.wrap} flex flex-wrap items-center justify-between gap-4 py-[.7rem]`}>
        <Link to="/" className={`${ui.logo} text-ink`}><span>🪺</span> TableNest</Link>
        <nav className="flex flex-wrap gap-1 rounded-full border border-line bg-card p-1">
          <NavLink to="/" end className={navClass}>Home</NavLink>
          <NavLink to="/explore" className={navClass}>Explore</NavLink>
          <NavLink to="/my-tables" className={navClass}>My Tables</NavLink>
          {user?.role === 'owner' && <NavLink to="/partner" className={navClass}>Partner Hub</NavLink>}
          {user?.role === 'admin' && <NavLink to="/control" className={navClass}>Control Room</NavLink>}
        </nav>
        <div className={ui.group}>
          {user ? (
            <>
              <span>Hi, {user.name.split(' ')[0]}</span>
              <button type="button" className={ui.btnGhostSmall} onClick={signOut}>Log out</button>
            </>
          ) : (
            <>
              <Link to="/login" className={ui.btnGhostSmall}>Log in</Link>
              <Link to="/signup" className={`${ui.btnSmall} !text-white`}>Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
