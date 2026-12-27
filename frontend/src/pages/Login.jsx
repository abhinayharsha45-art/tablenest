import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { afterLogin } from '../lib/home';
import * as ui from '../lib/ui';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const notify = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError('');
    try {
      const user = await login(form.email, form.password);
      notify(`Welcome, ${user.name}`);
      navigate(afterLogin(user, state?.from), { replace: true });
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="mx-auto min-h-[70vh] w-[min(420px,100%-2rem)] pt-10 pb-12">
      <form className={ui.panel} onSubmit={submit}>
        <h2 className="!mt-0">Welcome back</h2>
        <label>Email<input type="email" required value={form.email} onChange={set('email')} /></label>
        <label>Password<input type="password" required value={form.password} onChange={set('password')} /></label>
        {error && <p className={ui.errorText}>{error}</p>}
        <button className={`${ui.btn} ${ui.block}`} disabled={busy}>{busy ? 'Please wait…' : 'Log in'}</button>
        <p className={ui.muted}>New here? <Link to="/signup" state={state}>Create an account</Link></p>
      </form>
    </div>
  );
}
