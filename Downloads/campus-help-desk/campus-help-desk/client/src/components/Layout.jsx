import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const base = `/${user.role}`;
  return (
    <div className="shell">
      <aside>
        <h2>Campus Help Desk</h2>
        <nav>
          <NavLink to={base} end>Dashboard</NavLink>
          <NavLink to={`${base}/complaints`}>{user.role === 'admin' ? 'All complaints' : 'My complaints'}</NavLink>
          {user.role === 'student' && <NavLink to={`${base}/new`}>New complaint</NavLink>}
        </nav>
        <div className="who">
          <strong>{user.name}</strong><span>{user.rollNumber || 'Administrator'}</span>
          <button onClick={logout}>Log out</button>
        </div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
