import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorText } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [busy, setBusy] = useState('');
  const submit = (path, done) => async (e) => {
    e.preventDefault();
    if (busy) return;
    const form = e.target;
    setBusy(path);
    try {
      const res = await api.put(`/auth/${path}`, Object.fromEntries(new FormData(form)));
      setUser(res.data.data);
      if (path === 'change-password') form.reset();
      toast.success(done);
    } catch (err) { toast.error(errorText(err)); }
    setBusy('');
  };
  return (
    <div className="grid max-w-md gap-6">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <form onSubmit={submit('profile', 'Profile saved')} className="grid gap-3">
        <label>Name<input className="field" name="name" required minLength={2} maxLength={60} defaultValue={user.name} /></label>
        <label>Email<input className="field" name="email" type="email" required defaultValue={user.email} /></label>
        <button className="btn btn-primary" aria-busy={busy === 'profile'}>{busy === 'profile' ? 'Saving…' : 'Save profile'}</button>
      </form>
      <form onSubmit={submit('change-password', 'Password changed')} className="grid gap-3">
        <label>Current password<input className="field" name="currentPassword" type="password" required autoComplete="current-password" /></label>
        <label>New password<input className="field" name="newPassword" type="password" required minLength={8} maxLength={72} autoComplete="new-password" /></label>
        <button className="btn btn-primary" aria-busy={busy === 'change-password'}>{busy === 'change-password' ? 'Changing…' : 'Change password'}</button>
      </form>
      <button className="btn" onClick={() => logout().catch((e) => toast.error(errorText(e)))}>Log out</button>
    </div>
  );
}
