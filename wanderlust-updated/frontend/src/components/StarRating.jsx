export default function StarRating({ rating, onChange }) {
  if (onChange) {
    // Interactive
    return (
      <div className="stars" style={{ fontSize: '1.4rem', cursor: 'pointer' }}>
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} onClick={() => onChange(n)} style={{ color: n <= rating ? '#FFB400' : '#ddd' }}>★</span>
        ))}
      </div>
    );
  }
  // Display only
  return (
    <div className="stars">
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} style={{ color: n <= rating ? '#FFB400' : '#ddd' }}>★</span>
      ))}
    </div>
  );
}
