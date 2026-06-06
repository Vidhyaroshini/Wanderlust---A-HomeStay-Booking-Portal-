export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <i className="fa-solid fa-compass" style={{ marginRight: '0.4rem' }} />
        Wanderlust
      </div>
      <div>© {new Date().getFullYear()} Wanderlust. All rights reserved.</div>
      <div style={{ display: 'flex', gap: '1.2rem' }}>
        <a href="#" style={{ color: '#717171' }}>Privacy</a>
        <a href="#" style={{ color: '#717171' }}>Terms</a>
        <a href="#" style={{ color: '#717171' }}>Support</a>
      </div>
    </footer>
  );
}
