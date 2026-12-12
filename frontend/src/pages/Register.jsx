import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';

export default function Register() {
  const nav = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/register', 'POST', form);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      nav('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <form className="card" onSubmit={submit}>
        <h2>Register</h2>
        <input name="name" placeholder="Full name" value={form.name} onChange={change} required />
        <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
        <input name="phone" placeholder="Phone" value={form.phone} onChange={change} />
        <input name="password" type="password" placeholder="Password (min 6)" value={form.password} onChange={change} required />
        <select name="role" value={form.role} onChange={change}>
          <option value="customer">Customer</option>
          <option value="owner">Restaurant Owner</option>
        </select>
        {error && <p className="error">{error}</p>}
        <button disabled={loading}>{loading ? 'Please wait...' : 'Sign Up'}</button>
        <p className="link">Already have an account? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}
