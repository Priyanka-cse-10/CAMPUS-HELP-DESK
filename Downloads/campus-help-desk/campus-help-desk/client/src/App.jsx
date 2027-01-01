import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Complaints from './pages/Complaints';
import NewComplaint from './pages/NewComplaint';

export default function App() {
  const { user, loading } = useAuth();
  if (loading) return <p className="center">Loading… (a sleeping server can take a minute)</p>;
  const home = user ? `/${user.role}` : '/login';
  // key resets page state when switching between login and register
  const guest = (mode) => (user ? <Navigate to={home} replace /> : <AuthPage key={mode} mode={mode} />);
  const guard = (role) => (user?.role === role ? <Layout /> : <Navigate to={home} replace />);
  return (
    <Routes>
      <Route path="/login" element={guest('login')} />
      <Route path="/register" element={guest('register')} />
      <Route path="/student" element={guard('student')}>
        <Route index element={<Dashboard />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="new" element={<NewComplaint />} />
      </Route>
      <Route path="/admin" element={guard('admin')}>
        <Route index element={<Dashboard />} />
        <Route path="complaints" element={<Complaints />} />
      </Route>
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}
