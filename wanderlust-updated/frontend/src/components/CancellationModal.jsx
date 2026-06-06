export default function CancellationModal({ onClose, checkIn }) {
  const getCancellationDate = () => {
    if (!checkIn) return "";

    const date = new Date(checkIn);
    date.setDate(date.getDate() - 1);

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };
  return (
    <div className="modal-overlay">
      <div className="modal-box">
        {/* Header */}
        <div className="modal-header">
          <h3>Cancellation policy</h3>
          <button onClick={onClose}>✕</button>
        </div>



        {/* Content */}
        <div className="modal-content">
          <div className="policy-row">
            <div>
              <strong>Before</strong>
              <div>{getCancellationDate()}</div>
              <div>12:00 pm</div>
            </div>
            <div className="fullrefund">
              <strong>Full refund</strong>
              <p>Get back 100% of what you paid.</p>
            </div>
          </div>

          <hr />

          <div className="policy-row">
            <div>
              <strong>After</strong>
              <div>{getCancellationDate()}</div>
              <div>12:00 pm</div>
            </div>
            <div className="norefund">
              <strong>No refund</strong>
              <p>This reservation is non-refundable.</p>
            </div>
          </div>

          <hr />

          <p className="policy-note">
            Time shown is based on the location of the listing.
          </p>

          <p className="policy-note">
            <strong>Refund eligibility</strong>
            <br />
            If you’re making <span>scheduled payments</span>, your refund will
            depend on how much you’ve paid.
          </p>

          
        </div>
      </div>
    </div>
  );
}
