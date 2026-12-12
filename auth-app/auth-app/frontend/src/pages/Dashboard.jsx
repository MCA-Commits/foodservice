import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Dashboard() {
  const nav = useNavigate();
  const [user, setUser] = useState(null);

  const logout = () => {
    localStorage.clear();
    nav('/login');
  };

  useEffect(() => {
    api('/auth/me').then(setUser).catch(logout);
  }, []);

  if (!user) return <div className="page">Loading...</div>;

  return (
    <div className="page">
      <div className="card">
        <h2>Welcome, {user.name} 👋</h2>
        <p>Email: {user.email}</p>
        <p>Phone: {user.phone || '-'}</p>
        <p>Role: {user.role}</p>
        <button onClick={logout}>Logout</button>
      </div>
    </div>
  );
}
