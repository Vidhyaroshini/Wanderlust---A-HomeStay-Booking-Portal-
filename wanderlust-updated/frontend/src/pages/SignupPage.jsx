import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Flash from '../components/Flash';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [flash, setFlash] = useState(null);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      setFlash({ msg: 'Passwords do not match', type: 'danger' });
      return;
    }
    if (form.password.length < 6) {
      setFlash({ msg: 'Password must be at least 6 characters', type: 'danger' });
      return;
    }
    setLoading(true);
    setFlash(null);
    try {
      const data = await signup(form.username, form.email, form.password);
      navigate('/listings', { state: { flash: { msg: data.message || 'Welcome to Wanderlust!', type: 'success' } } });
    } catch (err) {
      // Show the real server error, network error, or a fallback
      const msg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        'Signup failed. Please try again.';
      setFlash({ msg, type: 'danger' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="auth-page">
        <div className="auth-card fade-in">
          <div className="auth-card-header">
            <div className="auth-logo">
              <i className="fa-solid fa-compass" />
            </div>
            <h2>Join Wanderlust</h2>
            <p>Create your account and start exploring</p>
          </div>

          <Flash message={flash?.msg} type={flash?.type} onClose={() => setFlash(null)} />

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label>Username</label>
              <div className="input-with-icon">
                <i className="fa-solid fa-user" />
                <input
                  type="text"
                  placeholder="Choose a username"
                  value={form.username}
                  onChange={set('username')}
                  required
                  autoFocus
                  minLength={3}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Email</label>
              <div className="input-with-icon">
                <i className="fa-solid fa-envelope" />
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={form.email}
                  onChange={set('email')}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <i className="fa-solid fa-lock" />
                <input
                  type="password"
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={set('password')}
                  required
                  minLength={6}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <div className="input-with-icon">
                <i className="fa-solid fa-lock" />
                <input
                  type="password"
                  placeholder="Repeat your password"
                  value={form.confirm}
                  onChange={set('confirm')}
                  required
                />
              </div>
            </div>
            <button
              className="btn btn-primary auth-submit-btn"
              type="submit"
              disabled={loading}
            >
              {loading
                ? <><i className="fa-solid fa-spinner fa-spin" /> Creating account...</>
                : <><i className="fa-solid fa-user-plus" /> Create Account</>
              }
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{' '}
            <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
