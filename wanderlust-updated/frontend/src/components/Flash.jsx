export default function Flash({ message, type = 'info', onClose }) {
  if (!message) return null;
  const icons = { success: 'fa-circle-check', danger: 'fa-circle-xmark', info: 'fa-circle-info' };
  return (
    <div className={`flash flash-${type}`}>
      <i className={`fa-solid ${icons[type] || icons.info}`} />
      <span style={{ flex: 1 }}>{message}</span>
      {onClose && (
        <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem', color: 'inherit' }}>
          <i className="fa-solid fa-xmark" />
        </button>
      )}
    </div>
  );
}
