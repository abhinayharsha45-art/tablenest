import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { afterLogin } from '../lib/home';
import * as ui from '../lib/ui';

export default function Signup() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', asOwner: false });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { signup } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const user = await signup(form);
      notify(`Welcome, ${user.name}`);
      navigate(afterLogin(user, state?.from), { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="mx-auto min-h-[70vh] w-[min(420px,100%-2rem)] pt-10 pb-12">
      <form className={ui.panel} onSubmit={submit}>
        <h2 className="!mt-0">Make your nest</h2>
        <label>Full name<input required value={form.name} onChange={set('name')} /></label>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Phone (optional)<input value={form.phone} onChange={set('phone')} /></label>
        <label>Password<input type="password" required minLength={8} value={form.password} onChange={set('password')} /></label>
        <label className="!mb-[.35rem] flex items-center gap-[.55rem] !text-[.95rem] !font-medium"><input type="checkbox" className="!m-0 !w-auto" checked={form.asOwner} onChange={set('asOwner')} /> I own or manage a restaurant</label>
        {error && <p className={ui.errorText}>{error}</p>}
        <button className={`${ui.btn} ${ui.block}`} disabled={busy}>{busy ? 'Please wait…' : 'Create account'}</button>
        <p className={ui.muted}>Already have an account? <Link to="/login" state={state}>Log in</Link></p>
      </form>
    </div>
  );
}
