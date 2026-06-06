import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../context/DarkModeContext';

export default function Navbar({ search, setSearch }) {
  const { user, logout } = useAuth();
  const { dark, toggle } = useDarkMode();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate('/');
  };

  return (
    <nav className={`navbar${scrolled ? ' navbar-scrolled' : ''}`}>
      <Link to="/" className="navbar-brand">
        <i className="fa-solid fa-compass" style={{ marginRight: '0.4rem' }} />
        Wanderlust
      </Link>

      {setSearch !== undefined && (
        <div className="navbar-search">
          <i className="fa-solid fa-magnifying-glass" />
          <input
            type="text"
            placeholder="Search destinations..."
            value={search || ''}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      )}

      <div className="navbar-actions">
        <button
          className="dark-toggle-btn"
          onClick={toggle}
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle dark mode"
        >
          <i className={`fa-solid ${dark ? 'fa-sun' : 'fa-moon'}`} />
        </button>

        {user ? (
          <>
            <Link to="/listings/new" className="btn btn-outline btn-sm">
              <i className="fa-solid fa-plus" /> Become a Host
            </Link>
            <div className="user-menu" ref={menuRef}>
              <button className="user-menu-btn" onClick={() => setOpen(o => !o)}>
                <i className="fa-solid fa-bars" style={{ fontSize: '0.85rem' }} />
                <div className="user-avatar">{user.username[0].toUpperCase()}</div>
              </button>
              {open && (
                <div className="dropdown">
                  <div style={{ padding: '0.7rem 1.2rem 0.4rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{user.username}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-light)' }}>{user.email}</div>
                  </div>
                  <Link to="/listings" className="dropdown-item" onClick={() => setOpen(false)}>
                    <i className="fa-solid fa-list" /> All Listings
                  </Link>
                  <Link to="/my-bookings" className="dropdown-item" onClick={() => setOpen(false)}>
                    <i className="fa-solid fa-suitcase-rolling" /> My Bookings
                  </Link>
                  <Link to="/wishlist" className="dropdown-item" onClick={() => setOpen(false)}>
                    <i className="fa-solid fa-heart" /> My Wishlist
                  </Link>
                  <Link to="/listings/new" className="dropdown-item" onClick={() => setOpen(false)}>
                    <i className="fa-solid fa-plus" /> New Listing
                  </Link>
                  <Link to="/about"  className="dropdown-item" onClick={() => setOpen(false)} >
                   <i className="fa-solid fa-circle-info"/> About
                  </Link>
                  <Link to="/contact"  className="dropdown-item" onClick={() => setOpen(false)}>
                   <i className="fa-solid fa-phone"></i>Contact
                  </Link>
                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <i className="fa-solid fa-right-from-bracket" /> Logout
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost btn-sm">Log in</Link>
            <Link to="/signup" className="btn btn-primary btn-sm">Sign up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
