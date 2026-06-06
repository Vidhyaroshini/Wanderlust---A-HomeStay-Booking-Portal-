import { useNavigate } from 'react-router-dom';

export default function LoginModal({ onClose }) {
  const navigate = useNavigate();
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ fontSize: '2.5rem', marginBottom: '0.8rem' }}>🔐</div>
        <h3>Login Required</h3>
        <p>You need to be logged in to book a place. Join Wanderlust to start your adventure!</p>
        <div className="modal-actions">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={() => { onClose(); navigate('/login'); }}>
            Log in
          </button>
          <button className="btn btn-outline" onClick={() => { onClose(); navigate('/signup'); }}>
            Sign up
          </button>
        </div>
      </div>
    </div>
  );
}
