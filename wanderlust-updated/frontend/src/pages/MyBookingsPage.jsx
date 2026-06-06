import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600",
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=600",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600",
  "https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600",
  "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600",
];

function getFallback(id) {
  if (!id) return FALLBACK_IMAGES[0];
  const idx =
    id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) %
    FALLBACK_IMAGES.length;
  return FALLBACK_IMAGES[idx];
}

function getStatus(checkIn, checkOut) {
  const now = new Date();
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  if (outDate < now) return "completed";
  if (inDate <= now && outDate >= now) return "active";
  return "upcoming";
}

const STATUS_META = {
  upcoming: {
    label: "Upcoming",
    color: "#2563eb",
    bg: "#eff6ff",
    icon: "fa-clock",
  },
  active: {
    label: "Active Stay",
    color: "#16a34a",
    bg: "#f0fdf4",
    icon: "fa-circle-check",
  },
  completed: {
    label: "Completed",
    color: "#6b7280",
    bg: "#f3f4f6",
    icon: "fa-flag-checkered",
  },
};

export default function MyBookingsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    const stored = JSON.parse(
      localStorage.getItem(`bookings_${user._id}`) || "[]",
    );
    setBookings(stored);
  }, [user, navigate]);

  const filtered =
    filter === "all"
      ? bookings
      : bookings.filter((b) => getStatus(b.checkIn, b.checkOut) === filter);

  const cancelBooking = async (id) => {
    const bookingToCancel = bookings.find((b) => b.id === id);
    if (!bookingToCancel) return;

    const nights = Math.max(
      1,
      Math.round(
        (new Date(bookingToCancel.checkOut) -
          new Date(bookingToCancel.checkIn)) /
          (1000 * 60 * 60 * 24),
      ),
    );

    const totalAmount =
      bookingToCancel.totalAmount ?? bookingToCancel.price * nights;

    try {
      await fetch("http://localhost:8080/api/cancel-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: user.username,
          email: user.email,
          bookingId: bookingToCancel.id,
          totalAmount,
          checkIn: bookingToCancel.checkIn, // 👈 important for refund logic
        }),
      });
       
      // remove from UI
      const updated = bookings.filter((b) => b.id !== id);
      setBookings(updated);
      localStorage.setItem(`bookings_${user._id}`, JSON.stringify(updated));
    } catch (err) {
      console.error("Cancel failed:", err);
    }
  };

  const counts = {
    all: bookings.length,
    upcoming: bookings.filter(
      (b) => getStatus(b.checkIn, b.checkOut) === "upcoming",
    ).length,
    active: bookings.filter(
      (b) => getStatus(b.checkIn, b.checkOut) === "active",
    ).length,
    completed: bookings.filter(
      (b) => getStatus(b.checkIn, b.checkOut) === "completed",
    ).length,
  };

  return (
    <>
      <Navbar />
      <div
        className="page-container fade-in"
        style={{ minHeight: "calc(100vh - 72px - 80px)" }}
      >
        {/* Page Header */}
        <div className="bookings-page-header">
          <div>
            <h1 className="bookings-page-title">
              <i
                className="fa-solid fa-suitcase-rolling"
                style={{ color: "var(--primary)", marginRight: "0.6rem" }}
              />
              My Bookings
            </h1>
            <p style={{ color: "var(--text-light)", marginTop: "0.3rem" }}>
              {bookings.length === 0
                ? "You haven't made any bookings yet"
                : `${bookings.length} booking${bookings.length !== 1 ? "s" : ""} total`}
            </p>
          </div>
          <Link to="/listings" className="btn btn-primary">
            <i className="fa-solid fa-magnifying-glass" /> Explore stays
          </Link>
        </div>

        {/* Filter Tabs */}
        <div className="bookings-filter-tabs">
          {[
            { key: "all", label: "All", icon: "fa-list" },
            { key: "upcoming", label: "Upcoming", icon: "fa-clock" },
            { key: "active", label: "Active", icon: "fa-circle-check" },
            { key: "completed", label: "Completed", icon: "fa-flag-checkered" },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`bookings-filter-tab${filter === tab.key ? " active" : ""}`}
              onClick={() => setFilter(tab.key)}
            >
              <i className={`fa-solid ${tab.icon}`} />
              {tab.label}
              {counts[tab.key] > 0 && (
                <span className="tab-badge">{counts[tab.key]}</span>
              )}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {filtered.length === 0 ? (
          <div className="bookings-empty">
            <div className="bookings-empty-icon">
              {filter === "all" ? (
                <i className="fa-solid fa-suitcase-rolling" />
              ) : (
                <i
                  className={`fa-solid ${STATUS_META[filter]?.icon || "fa-list"}`}
                />
              )}
            </div>
            <h3>
              {filter === "all" ? "No bookings yet" : `No ${filter} bookings`}
            </h3>
            <p>
              {filter === "all"
                ? "Discover amazing stays and make your first booking!"
                : `You don't have any ${filter} bookings right now.`}
            </p>
            <Link
              to="/listings"
              className="btn btn-primary"
              style={{ marginTop: "1.2rem" }}
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="bookings-list">
            {filtered.map((booking) => {
              const status = getStatus(booking.checkIn, booking.checkOut);
              const meta = STATUS_META[status];
              const nights = Math.max(
                1,
                Math.round(
                  (new Date(booking.checkOut) - new Date(booking.checkIn)) /
                    (1000 * 60 * 60 * 24),
                ),
              );
              const fallback = getFallback(booking.listingId);

              return (
                <div key={booking.id} className="booking-card fade-in">
                  {/* Image */}
                  <div className="booking-card-img">
                    <img
                      src={booking.image || fallback}
                      alt={booking.title}
                      onError={(e) => {
                        e.target.src = fallback;
                      }}
                    />
                    <div
                      className="booking-card-status-badge"
                      style={{ background: meta.bg, color: meta.color }}
                    >
                      <i
                        className={`fa-solid ${meta.icon}`}
                        style={{ fontSize: "0.7rem" }}
                      />
                      {meta.label}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="booking-card-body">
                    <div className="booking-card-top">
                      <div>
                        <h3 className="booking-card-title">{booking.title}</h3>
                        <p className="booking-card-location">
                          <i
                            className="fa-solid fa-location-dot"
                            style={{
                              color: "var(--primary)",
                              marginRight: "0.3rem",
                            }}
                          />
                          {booking.location}
                        </p>
                      </div>
                      <div className="booking-card-price-block">
                        <div className="booking-card-total">
                          ₹
                          {(
                            booking.totalAmount ?? booking.price
                          ).toLocaleString("en-IN")}
                        </div>
                        <div className="booking-card-per-night">
                          ₹{booking.price?.toLocaleString("en-IN")} / night
                        </div>
                      </div>
                    </div>

                    {/* Dates */}
                    <div className="booking-dates-row">
                      <div className="booking-date-chip">
                        <i
                          className="fa-regular fa-calendar"
                          style={{ color: "var(--primary)" }}
                        />
                        <div>
                          <div className="booking-date-label">Check-in</div>
                          <div className="booking-date-val">
                            {new Date(booking.checkIn).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="booking-nights-badge">
                        <i className="fa-solid fa-moon" /> {nights} night
                        {nights !== 1 ? "s" : ""}
                      </div>
                      <div className="booking-date-chip">
                        <i
                          className="fa-regular fa-calendar-check"
                          style={{ color: "var(--teal)" }}
                        />
                        <div>
                          <div className="booking-date-label">Check-out</div>
                          <div className="booking-date-val">
                            {new Date(booking.checkOut).toLocaleDateString(
                              "en-IN",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Payment method */}
                    <div className="booking-meta-row">
                      <span className="booking-meta-chip">
                        <i className="fa-solid fa-credit-card" />
                        {booking.paymentMethod
                          ? booking.paymentMethod.charAt(0).toUpperCase() +
                            booking.paymentMethod.slice(1)
                          : "Card"}
                      </span>
                      <span className="booking-meta-chip">
                        <i className="fa-solid fa-receipt" />
                        Booking #{booking.id?.slice(-6).toUpperCase() || "N/A"}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="booking-card-actions">
                      <Link
                        to={`/listings/${booking.listingId}`}
                        className="btn btn-outline btn-sm"
                      >
                        <i className="fa-solid fa-eye" /> View listing
                      </Link>
                      {status === "upcoming" && (
                        <button
                          className="btn btn-sm"
                          style={{
                            color: "var(--primary)",
                            border: "1.5px solid var(--primary)",
                            background: "transparent",
                          }}
                          onClick={() => {
                            if (window.confirm("Cancel this booking? your amount will be refunded within 7 working days explore the cancellation policy to know more"))
                              cancelBooking(booking.id);
                          }}
                        >
                          <i className="fa-solid fa-xmark" /> Cancel
                        </button>
                      )}
                      {status === "completed" && (
                        <Link
                          to={`/listings/${booking.listingId}`}
                          className="btn btn-primary btn-sm"
                        >
                          <i className="fa-solid fa-rotate-right" /> Book again
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
