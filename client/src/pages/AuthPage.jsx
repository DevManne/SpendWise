import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errorText } from '../services/api';

export default function AuthPage({ mode }) {
  const { sign } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const creating = mode === 'register';
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setError('');
    try { await sign(mode, Object.fromEntries(new FormData(e.target))); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  }
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-sm content-center gap-4 p-6">
      <h1 className="text-3xl font-semibold">{creating ? 'Create your SpendWise account' : 'Log in to SpendWise'}</h1>
      <form onSubmit={submit} className="grid gap-3">
        {creating && <label>Name<input className="field" name="name" required minLength={2} maxLength={60} autoComplete="name" /></label>}
        <label>Email<input className="field" name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input className="field" name="password" type="password" required minLength={creating ? 8 : 1} maxLength={72} autoComplete={creating ? 'new-password' : 'current-password'} /></label>
        {error && <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>}
        <button className="btn btn-primary" aria-busy={busy}>{busy ? 'Please wait…' : creating ? 'Create account' : 'Log in'}</button>
      </form>
      <Link className="text-indigo-700 underline dark:text-indigo-400" to={creating ? '/login' : '/register'}>{creating ? 'Log in instead' : 'Create an account'}</Link>
    </main>
  );
}
