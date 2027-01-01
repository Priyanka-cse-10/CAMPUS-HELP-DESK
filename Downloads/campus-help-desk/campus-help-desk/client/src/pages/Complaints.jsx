import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import api, { message } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import { CATEGORIES, PRIORITIES, STATUSES } from '../services/options';

export default function Complaints() {
  const admin = useAuth().user.role === 'admin';
  const [filters, setFilters] = useState({ search: '', category: '', priority: '', status: '' });
  const [items, setItems] = useState(null);
  const [open, setOpen] = useState(null);
  const [error, setError] = useState('');
  const latest = useRef(0);

  const load = useCallback(async () => {
    const id = ++latest.current; // ignore slow, outdated responses
    try {
      const { data } = await api.get('/complaints', { params: filters });
      if (id === latest.current) { setItems(data); setError(''); }
    } catch (e) { if (id === latest.current) setError(message(e)); }
  }, [filters]);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const act = async (request) => {
    try { await request(); await load(); } catch (e) { setError(message(e)); }
  };
  const bind = (name) => ({ value: filters[name], onChange: (e) => setFilters({ ...filters, [name]: e.target.value }) });
  const select = (name, all, list) => (
    <select aria-label={name} {...bind(name)}><option value="">{all}</option>{list.map((v) => <option key={v}>{v}</option>)}</select>
  );
  return (
    <>
      <h1>{admin ? 'All complaints' : 'My complaints'}</h1>
      <div className="filters">
        <input placeholder="Search title or description" aria-label="search" {...bind('search')} />
        {select('category', 'All categories', CATEGORIES)}
        {select('priority', 'All priorities', PRIORITIES)}
        {select('status', 'All statuses', STATUSES)}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {!items ? <p>Loading…</p> : items.length === 0 ? <p>No complaints match.</p> : (
        <div className="panel scroll">
          <table>
            <thead><tr><th>Title</th>{admin && <th>Student</th>}<th>Category</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {items.map((c) => (
                <Fragment key={c._id}>
                  <tr>
                    <td>{c.title}</td>
                    {admin && <td>{c.student?.name || 'Removed'}<br /><small>{c.student?.rollNumber}</small></td>}
                    <td>{c.category}</td><td>{c.priority}</td>
                    <td>{admin ? (
                      <select aria-label="Change status" value={c.status} onChange={(e) => act(() => api.patch(`/complaints/${c._id}/status`, { status: e.target.value }))}>
                        {STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    ) : <StatusBadge status={c.status} />}</td>
                    <td className="actions">
                      <button onClick={() => setOpen(open === c._id ? null : c._id)}>{open === c._id ? 'Hide' : admin ? 'View' : 'Track'}</button>
                      {admin && <button className="danger" onClick={() => window.confirm('Delete this complaint permanently?') && act(() => api.delete(`/complaints/${c._id}`))}>Delete</button>}
                    </td>
                  </tr>
                  {open === c._id && (
                    <tr><td colSpan={admin ? 6 : 5}>
                      <p className="desc">{c.description}</p>
                      <ol>{c.history.map((h, i) => <li key={i}><StatusBadge status={h.status} /> {new Date(h.at).toLocaleString()}</li>)}</ol>
                    </td></tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
