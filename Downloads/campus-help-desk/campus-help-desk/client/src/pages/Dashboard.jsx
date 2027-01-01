import { useEffect, useState } from 'react';
import { Bar, BarChart, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { message } from '../services/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#d98e04', '#2563c9', '#1d8a5b'];
const Chart = ({ title, children }) => (
  <section className="panel"><h3>{title}</h3><ResponsiveContainer width="100%" height={260}>{children}</ResponsiveContainer></section>
);
const bars = (data) => (
  <BarChart data={data}><XAxis dataKey="name" fontSize={11} /><YAxis allowDecimals={false} width={28} /><Tooltip /><Bar dataKey="count" fill="#3b4cca" radius={[4, 4, 0, 0]} /></BarChart>
);

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/complaints/stats').then((r) => setStats(r.data)).catch((e) => setError(message(e))); }, []);
  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading…</p>;
  return (
    <>
      <h1>{user.role === 'admin' ? 'Admin dashboard' : `Welcome, ${user.name}`}</h1>
      <div className="cards">
        {[{ name: 'Total', count: stats.total }, ...stats.status].map((s) => (
          <div className="panel" key={s.name}><span>{s.name}</span><strong>{s.count}</strong></div>
        ))}
      </div>
      {stats.total === 0 ? <p>No complaints yet. Charts appear after the first one.</p> : (
        <div className="charts">
          <Chart title="By status">
            <PieChart><Pie data={stats.status} dataKey="count" nameKey="name" innerRadius={55} outerRadius={90}>
              {stats.status.map((s, i) => <Cell key={s.name} fill={COLORS[i]} />)}
            </Pie><Tooltip /><Legend /></PieChart>
          </Chart>
          <Chart title="By category">{bars(stats.category)}</Chart>
          <Chart title="By priority">{bars(stats.priority)}</Chart>
        </div>
      )}
    </>
  );
}
