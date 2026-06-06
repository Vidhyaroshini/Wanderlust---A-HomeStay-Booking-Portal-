import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useState } from "react";
import CancellationModal from "../components/CancellationModal";
import PriceBreakdownModal from "../components/PriceBreakdownModal";
import { useAuth } from "../context/AuthContext";

export default function BookingPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showPolicy, setShowPolicy] = useState(false);

  if (!state) return <div>No booking data</div>;
  const [showPrice, setShowPrice] = useState(false);
  const {
    listing,
    checkIn,
    checkOut,
    guests,
    total,
    nights,
    subtotal,
    serviceFee,
    taxes,
  } = state;

  const totalGuests = guests.adults + guests.children;
  const getCancellationDate = () => {
    if (!checkIn) return "";

    const date = new Date(checkIn);
    date.setDate(date.getDate() - 1); // 👈 subtract 1 day

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };
  const handlePayment = async () => {
    try {
      const res = await fetch(
        "http://localhost:8080/api/payment/create-order",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amount: total,
            bookingData: {
              listing,
              checkIn,
              checkOut,
              guests,
            },
          }),
        },
      );

      const order = await res.json();

      const options = {
        key: "rzp_test_SZ2dOXTPZemIne",
        amount: order.amount,
        currency: "INR",
        name: "Stay Booking",
        description: "Room Booking",
        order_id: order.id,

        handler: async function (response) {
          // 🔐 verify payment
          await fetch("http://localhost:8080/api/payment/verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(response),
          });

          // ✅ SAVE BOOKING HERE
          if (!user) {
            alert("User not found");
            return;
          }

          const booking = {
            id: response.razorpay_payment_id,
            listingId: listing._id,
            title: listing.title,
            location: `${listing.location}, ${listing.country}`,
            image: listing.images?.[0]?.url || "",
            price: listing.price,
            totalAmount:total,
            checkIn,
            checkOut,
            paymentMethod: "razorpay",
          };

          const existing = JSON.parse(
            localStorage.getItem(`bookings_${user._id}`) || "[]",
          );

          localStorage.setItem(
            `bookings_${user._id}`,
            JSON.stringify([booking, ...existing]),
          );

          // ✅ REDIRECT
          navigate("/my-bookings");
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container booking-page">
        <div className="booking-page-grid">
          {/* LEFT */}
          <div className="booking-left">
            <h1 className="booking-title">Confirm and pay</h1>

            <h3>Proceed to payment</h3>
            <p className="booking-subtext">
              You’ll be directed to Razorpay to complete payment.
            </p>

            <hr />

            <p className="booking-terms">
              By selecting the button, I agree to the <span>booking terms</span>
              .
            </p>

            <button className="btn-dark" onClick={handlePayment}>
              Continue to Razorpay
            </button>
          </div>

          {/* RIGHT CARD */}
          <div className="booking-summary-card">
            <img
              src={listing.images?.[0]?.url || "/fallback.jpg"}
              alt="room"
              className="booking-img"
            />

            <div className="booking-card-content">
              <h3 className="listing-title">{listing.title}</h3>
              <div className="cancellation-box">
                <strong>Free cancellation</strong>
                <p>
                  Cancel before 12:00 pm on {getCancellationDate()} for a full
                  refund.{" "}
                  <span
                    className="Fullpolicy"
                    onClick={() => setShowPolicy(true)}
                  >
                    Full policy
                  </span>
                </p>
              </div>{" "}
              <br />
              <div className="booking-section">
                <strong>Dates</strong>
                <span>
                  {checkIn} → {checkOut}
                </span>
              </div>
              <div className="booking-section">
                <strong>Guests</strong>
                <span>{totalGuests} guests</span>
              </div>
              <hr />
              <div className="summary-row">
                <span>{nights} nights</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="summary-row">
                <span>Taxes</span>
                <span>₹{taxes}</span>
              </div>
              <hr />
              <br />
              <div className="summary-total">
                <span>Total INR</span>
                <span>₹{total}</span>
              </div>
              <span className="price-link" onClick={() => setShowPrice(true)}>
                Price breakdown
              </span>
            </div>
          </div>
        </div>
      </div>
      {showPolicy && (
        <CancellationModal
          onClose={() => setShowPolicy(false)}
          checkIn={checkIn}
        />
      )}
      {showPrice && (
        <PriceBreakdownModal
          onClose={() => setShowPrice(false)}
          nights={nights}
          checkIn={checkIn}
          checkOut={checkOut}
          subtotal={subtotal}
          serviceFee={serviceFee} // or your dynamic fee
          taxes={taxes}
          total={total}
        />
      )}
    </>
  );
}
