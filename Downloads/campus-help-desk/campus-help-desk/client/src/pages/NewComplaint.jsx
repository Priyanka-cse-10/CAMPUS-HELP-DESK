import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { message } from '../services/api';
import { CATEGORIES, PRIORITIES } from '../services/options';

export default function NewComplaint() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: CATEGORIES[0], priority: 'Medium' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const bind = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { await api.post('/complaints', form); navigate('/student/complaints'); }
    catch (err) { setError(message(err)); setBusy(false); }
  };
  return (
    <>
      <h1>New complaint</h1>
      <form className="panel form" onSubmit={submit}>
        <label>Title<input {...bind('title')} required minLength={5} maxLength={100} /></label>
        <label>Description<textarea {...bind('description')} required minLength={10} maxLength={2000} rows={6} /></label>
        <label>Category<select {...bind('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Priority<select {...bind('priority')}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button disabled={busy}>{busy ? 'Submitting…' : 'Submit complaint'}</button>
      </form>
    </>
  );
}
