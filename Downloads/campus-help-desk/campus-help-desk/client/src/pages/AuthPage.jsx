import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { message } from '../services/api';

export default function AuthPage({ mode }) {
  const { authenticate } = useAuth();
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const register = mode === 'register';
  const field = (name, label, type = 'text', extra = {}) => (
    <label>{label}<input type={type} required value={form[name] || ''} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...extra} /></label>
  );
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await authenticate(mode, form); } catch (err) { setError(message(err)); setBusy(false); }
  };
  return (
    <div className="auth">
      <section><h1>Campus Help Desk</h1><p>Report a problem on campus and follow it until it is fixed.</p></section>
      <form onSubmit={submit}>
        <h2>{register ? 'Create student account' : 'Log in'}</h2>
        {register && field('name', 'Full name', 'text', { maxLength: 60 })}
        {register && field('rollNumber', 'Roll number', 'text', { maxLength: 20 })}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password', register ? { minLength: 8, maxLength: 72 } : {})}
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
        <p>{register ? <Link to="/login">I already have an account</Link> : <Link to="/register">Register as a student</Link>}</p>
      </form>
    </div>
  );
}
