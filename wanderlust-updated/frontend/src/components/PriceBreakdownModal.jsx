export default function PriceBreakdownModal({
  onClose,
  nights,
  checkIn,
  checkOut,
  subtotal,
  serviceFee,
  taxes,
  total,
}) {
  return (
    <div className="modal-overlay">
      <div className="modal-box price-modal">

        {/* Header */}
        <div className="modal-header">
          <h3>Price breakdown</h3>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="price-content">

          {/* Nights */}
          <div className="price-row">
            <span>
              {nights} nights · {checkIn} → {checkOut}
            </span>
            <span>₹{subtotal}</span>
          </div>

          {/* Service Fee */}
          <div className="price-row">
            <span>Service fee</span>
            <span>₹{serviceFee}</span>
          </div>

          {/* Taxes */}
          <div className="price-row underline">
            <span>Taxes</span>
            <span>₹{taxes}</span>
          </div>

          <hr />

          {/* Total */}
          <div className="price-total">
            <span>Total INR</span>
            <span>₹{total}</span>
          </div>

        </div>
      </div>
    </div>
  );
}