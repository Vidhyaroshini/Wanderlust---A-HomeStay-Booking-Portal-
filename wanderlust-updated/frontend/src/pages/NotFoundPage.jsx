import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function NotFoundPage() {
  return (
    <>
      <Navbar />
      <div style={{ textAlign: 'center', padding: '6rem 2rem' }}>
        <div style={{ fontSize: '5rem', marginBottom: '1rem' }}>🗺️</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.5rem', marginBottom: '0.5rem' }}>
          Lost in the world?
        </h1>
        <p style={{ color: 'var(--text-light)', marginBottom: '2rem', fontSize: '1.05rem' }}>
          The page you're looking for doesn't exist.
        </p>
        <Link to="/" className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '1rem' }}>
          <i className="fa-solid fa-house" /> Go Home
        </Link>
      </div>
    </>
  );
}
