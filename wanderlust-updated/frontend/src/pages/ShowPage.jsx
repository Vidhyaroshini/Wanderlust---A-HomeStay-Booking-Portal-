import { useState, useEffect } from "react";
import { useParams, useNavigate, Link ,useLocation} from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Flash from "../components/Flash";
import StarRating from "../components/StarRating";
import LoginModal from "../components/LoginModal";
import Map from "../components/Map";
import { useAuth } from "../context/AuthContext";
import api from "../api";
import "mapbox-gl/dist/mapbox-gl.css";

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=900",
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=900",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=900",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=900",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900",
  "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=900",
];

function getListingFallback(id) {
  if (!id) return FALLBACK_IMAGES[0];
  const idx =
    id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) %
    FALLBACK_IMAGES.length;
  return FALLBACK_IMAGES[idx];
}

export default function ShowPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  // Review form state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  // Booking state
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("card");
  const [booked, setBooked] = useState(false);
  const [bookingStep, setBookingStep] = useState(1); // 1=dates, 2=payment, 3=confirm
  const [showGuestsDropdown, setShowGuestsDropdown] = useState(false);
  const [guests, setGuests] = useState({
    adults: 1,
    children: 0,
    infants: 0,
    pets: 0,
  });

  useEffect(() => {
  if (location.state?.flash) {
    setFlash(location.state.flash);

    // remove after showing once
    window.history.replaceState({}, document.title);
  }
}, [location.state]);
  useEffect(() => {
    api
      .get(`/listings/${id}`)
      .then((res) => {
        console.log("LISTING:", res.data.listing);
        setListing(res.data.listing);
      })
      .catch(() => setFlash({ msg: "Listing not found", type: "danger" }))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBook = (e) => {
    e.preventDefault();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!checkIn || !checkOut) {
      setFlash({
        msg: "Please select check-in and check-out dates",
        type: "danger",
      });
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    navigate("/booking", {
      state: {
        listing,
        checkIn,
        checkOut,
        guests,
        total,
        nights,
        subtotal,
        taxes,
        serviceFee,
      },
    });
  };

  const handleReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    setReviewLoading(true);
    try {
      const res = await api.post(`/listings/${id}/reviews`, {
        rating,
        comment,
      });
      const newReview = {
        ...res.data.review,
        author: {
          _id: user._id,
          username: user.username,
        },
      };
      setListing((prev) => ({
        ...prev,
        reviews: [...(prev.reviews || []), newReview],
      }));
      setComment("");
      setRating(5);
      setFlash({ msg: "Review submitted!", type: "success" });
    } catch (err) {
      setFlash({
        msg: err.response?.data?.error || "Failed to submit review",
        type: "danger",
      });
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    try {
      await api.delete(`/listings/${id}/reviews/${reviewId}`);
      setListing((prev) => ({
        ...prev,
        reviews: prev.reviews.filter((r) => r._id !== reviewId),
      }));
      setFlash({ msg: "Review deleted", type: "success" });
    } catch {
      setFlash({ msg: "Could not delete review", type: "danger" });
    }
  };

  const handleDeleteListing = async () => {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await api.delete(`/listings/${id}`);
      navigate("/listings", {
        state: { flash: { msg: "Listing deleted", type: "success" } },
      });
    } catch {
      setFlash({ msg: "Could not delete listing", type: "danger" });
    }
  };

  const nights =
    checkIn && checkOut
      ? Math.max(
          0,
          Math.round(
            (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24),
          ),
        )
      : 0;
  const subtotal = nights * (listing?.price || 0);
  const taxes = Math.round(subtotal * 0.05);
  const serviceFee = Math.round(subtotal * 0.05);
  const total = subtotal + taxes + serviceFee;

  const avgRating = listing?.reviews?.length
    ? (
        listing.reviews.reduce((s, r) => s + (r.rating || 0), 0) /
        listing.reviews.length
      ).toFixed(1)
    : null;
  const totalGuests = guests.adults + guests.children;

  const updateGuest = (type, value) => {
    setGuests((prev) => ({
      ...prev,
      [type]: Math.max(0, prev[type] + value),
    }));
  };
  if (loading)
    return (
      <>
        <Navbar />
        <div className="spinner-wrap">
          <div className="spinner" />
        </div>
      </>
    );

  if (!listing)
    return (
      <>
        <Navbar />
        <div
          className="page-container"
          style={{ textAlign: "center", padding: "4rem" }}
        >
          <h2>Listing not found</h2>
          <Link
            to="/listings"
            className="btn btn-primary"
            style={{ marginTop: "1rem" }}
          >
            Back to Listings
          </Link>
        </div>
      </>
    );
  const images = listing.images?.length
    ? listing.images
    : listing.image
      ? [listing.image]
      : [];

  const isOwner =
    user &&
    listing.owner &&
    (listing.owner._id === user._id || listing.owner === user._id);

  return (
    <>
      <Navbar />
      {showLoginModal && (
        <LoginModal onClose={() => setShowLoginModal(false)} />
      )}

      <div className="page-container fade-in">
        <Flash
          message={flash?.msg}
          type={flash?.type}
          onClose={() => setFlash(null)}
        />

        {/* Breadcrumb */}
        <div
          style={{
            fontSize: "0.85rem",
            color: "var(--text-light)",
            marginBottom: "1rem",
          }}
        >
          <Link to="/" style={{ color: "var(--text-light)" }}>
            Home
          </Link>
          {" / "}
          <Link to="/listings" style={{ color: "var(--text-light)" }}>
            Listings
          </Link>
          {" / "}
          <span style={{ color: "var(--text)" }}>{listing.title}</span>
        </div>

        {/* Title */}
        <h1 className="show-title">{listing.title}</h1>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "1.2rem",
            flexWrap: "wrap",
          }}
        >
          {avgRating && (
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.3rem",
                fontWeight: 600,
              }}
            >
              <i className="fa-solid fa-star" style={{ color: "#FFB400" }} />{" "}
              {avgRating}
              <span style={{ color: "var(--text-light)", fontWeight: 400 }}>
                ({listing.reviews.length} reviews)
              </span>
            </span>
          )}
          <span style={{ color: "var(--text-light)" }}>·</span>
          <span className="show-location">
            <i
              className="fa-solid fa-location-dot"
              style={{ color: "var(--primary)", marginRight: "0.3rem" }}
            />
            {listing.location}, {listing.country}
          </span>
        </div>

        {images.length <= 1 ? (
          // ✅ 0 OR 1 IMAGE → FULL WIDTH
          <div className="single-image" onClick={() => setShowGallery(true)}>
            <img
              src={
                images.length === 1
                  ? images[0].url
                  : getListingFallback(listing._id)
              }
              alt="main"
            />
          </div>
        ) : (
          // ✅ MULTIPLE IMAGES → AIRBNB GRID
          <div className="airbnb-wrapper">
            <div className="airbnb-grid">
              {/* BIG IMAGE */}
              <div className="main-img" onClick={() => setShowGallery(true)}>
                <img src={images[0].url} alt="main" />
              </div>

              {/* SIDE IMAGES */}
              <div className="side-imgs">
                {images.slice(1, 5).map((img, i) => (
                  <div
                    key={i}
                    className="side-img-wrapper"
                    onClick={() => setShowGallery(true)}
                  >
                    <img src={img.url} alt={`img-${i}`} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="show-grid">
          {/* Left: Details + Reviews */}
          <div>
            {/* Host */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1.2rem",
              }}
            >
              <div
                className="user-avatar"
                style={{ width: 48, height: 48, fontSize: "1.1rem" }}
              >
                {listing.owner?.username?.[0]?.toUpperCase() || "W"}
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>
                  Hosted by {listing.owner?.username || "Wanderlust"}
                </div>
                <div
                  style={{ fontSize: "0.85rem", color: "var(--text-light)" }}
                >
                  Superhost
                </div>
              </div>
            </div>

            <hr className="show-divider" />

            {/* Description */}
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.2rem",
                marginBottom: "0.7rem",
              }}
            >
              About this place
            </h3>
            <p
              style={{
                color: "var(--text-light)",
                lineHeight: 1.7,
                marginBottom: "1.5rem",
              }}
            >
              {listing.description}
            </p>

            {/* Amenities */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.8rem",
                marginBottom: "1.5rem",
              }}
            >
              {[
                { icon: "fa-wifi", label: "Free WiFi" },
                { icon: "fa-car", label: "Free parking" },
                { icon: "fa-kitchen-set", label: "Kitchen" },
                { icon: "fa-dumbbell", label: "Gym access" },
              ].map((f) => (
                <div
                  key={f.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.7rem",
                    padding: "0.7rem",
                    border: "1px solid var(--border)",
                    borderRadius: 10,
                  }}
                >
                  <i
                    className={`fa-solid ${f.icon}`}
                    style={{ color: "var(--primary)", width: 20 }}
                  />
                  <span style={{ fontSize: "0.9rem" }}>{f.label}</span>
                </div>
              ))}
            </div>

            <hr className="show-divider" />

            {/* Reviews */}
            <h3
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "1.2rem",
                marginBottom: "1rem",
              }}
            >
              <i
                className="fa-solid fa-star"
                style={{ color: "#FFB400", marginRight: "0.4rem" }}
              />
              {avgRating
                ? `${avgRating} · ${listing.reviews.length} review${listing.reviews.length !== 1 ? "s" : ""}`
                : "No reviews yet"}
            </h3>

            {listing.reviews?.map((review) => (
              <div key={review._id} className="review-card">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <div>
                    <div className="review-author">
                      <i
                        className="fa-solid fa-circle-user"
                        style={{
                          marginRight: "0.4rem",
                          color: "var(--primary)",
                        }}
                      />
                      {review.author?.username || "Guest"}
                    </div>
                    <StarRating rating={review.rating} />
                    <div className="review-comment">{review.comment}</div>
                  </div>
                  {user && review.author?._id === user._id && (
                    <button
                      className="btn btn-sm"
                      style={{
                        color: "var(--primary)",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                      }}
                      onClick={() => handleDeleteReview(review._id)}
                    >
                      <i className="fa-solid fa-trash" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {/* Add Review */}
            <div
              style={{
                marginTop: "1.5rem",
                padding: "1.5rem",
                background: "var(--card-bg, #fafafa)",
                borderRadius: 14,
                border: "1px solid var(--border)",
              }}
            >
              <h4
                style={{
                  marginBottom: "1rem",
                  fontFamily: "var(--font-display)",
                }}
              >
                Leave a Review
              </h4>
              {user ? (
                <form onSubmit={handleReview}>
                  <div className="form-group">
                    <label>Your Rating</label>
                    <StarRating rating={rating} onChange={setRating} />
                  </div>
                  <div className="form-group">
                    <label>Your Comment</label>
                    <textarea
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your experience..."
                      required
                    />
                  </div>
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={reviewLoading}
                  >
                    {reviewLoading ? "Submitting..." : "Submit Review"}
                  </button>
                </form>
              ) : (
                <div style={{ textAlign: "center", padding: "1rem" }}>
                  <p
                    style={{
                      color: "var(--text-light)",
                      marginBottom: "0.8rem",
                    }}
                  >
                    Login to leave a review
                  </p>
                  <button
                    className="btn btn-primary"
                    onClick={() => setShowLoginModal(true)}
                  >
                    Log in
                  </button>
                </div>
              )}
            </div>

            {/* Owner actions */}
            {isOwner && (
              <div
                style={{ display: "flex", gap: "0.8rem", marginTop: "1.5rem" }}
              >
                <Link to={`/listings/${id}/edit`} className="btn btn-outline">
                  <i className="fa-solid fa-pen" /> Edit Listing
                </Link>
                <button
                  className="btn btn-danger"
                  onClick={handleDeleteListing}
                >
                  <i className="fa-solid fa-trash" /> Delete
                </button>
              </div>
            )}
          </div>

          {/* Right: Booking Box — clean, no reviews */}
          <div>
            <div className="book-box">
              <div className="book-box-price">
                ₹{listing.price?.toLocaleString("en-IN")}
                <span> / night</span>
              </div>

              {avgRating && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.4rem",
                    fontSize: "0.85rem",
                    marginBottom: "1rem",
                    color: "var(--text-light)",
                  }}
                >
                  <i
                    className="fa-solid fa-star"
                    style={{ color: "#FFB400" }}
                  />
                  <span style={{ fontWeight: 600, color: "var(--text)" }}>
                    {avgRating}
                  </span>
                  <span>·</span>
                  <span>{listing.reviews?.length} reviews</span>
                </div>
              )}

              {booked ? (
                <div className="booking-confirmed-box">
                  <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>
                    🎉
                  </div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: "1.1rem",
                      marginBottom: "0.3rem",
                    }}
                  >
                    Booking Confirmed!
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-light)",
                      marginBottom: "1rem",
                    }}
                  >
                    {new Date(checkIn).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}{" "}
                    →{" "}
                    {new Date(checkOut).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      gap: "0.5rem",
                      flexDirection: "column",
                    }}
                  >
                    <Link
                      to="/my-bookings"
                      className="btn btn-primary"
                      style={{ justifyContent: "center" }}
                    >
                      <i className="fa-solid fa-suitcase-rolling" /> View My
                      Bookings
                    </Link>
                    <button
                      className="btn btn-outline"
                      style={{ width: "100%", justifyContent: "center" }}
                      onClick={() => {
                        setBooked(false);
                        setBookingStep(1);
                      }}
                    >
                      Modify Booking
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleBook}>
                  {/* Date Picker */}
                  <div className="booking-dates-grid">
                    <div className="booking-date-field">
                      <div className="booking-field-label">
                        <i className="fa-regular fa-calendar" /> Check-in
                      </div>
                      <input
                        type="date"
                        value={checkIn}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(e) => setCheckIn(e.target.value)}
                        className="booking-date-input"
                      />
                    </div>
                    <div className="booking-date-field booking-date-field-right">
                      <div className="booking-field-label">
                        <i className="fa-regular fa-calendar-check" /> Check-out
                      </div>
                      <input
                        type="date"
                        value={checkOut}
                        min={checkIn || new Date().toISOString().split("T")[0]}
                        onChange={(e) => setCheckOut(e.target.value)}
                        className="booking-date-input"
                      />
                    </div>
                  </div>

                  {/* Guests */}
                  <div className="booking-section-label">Guests</div>

                  <div
                    className="guests-box"
                    onClick={() => setShowGuestsDropdown((prev) => !prev)}
                  >
                    <div>
                      <div className="guests-label">GUESTS</div>
                      <div className="guests-value">
                        {totalGuests} guest{totalGuests !== 1 ? "s" : ""}
                      </div>
                    </div>
                    <i
                      className={`fa-solid fa-chevron-${showGuestsDropdown ? "up" : "down"}`}
                    />
                  </div>

                  {/* Dropdown */}
                  {showGuestsDropdown && (
                    <div className="guests-dropdown">
                      {[
                        { key: "adults", label: "Adults", sub: "Age 13+" },
                        {
                          key: "children",
                          label: "Children",
                          sub: "Ages 2–12",
                        },
                        { key: "infants", label: "Infants", sub: "Under 2" },
                        { key: "pets", label: "Pets", sub: "Service animals?" },
                      ].map((item) => (
                        <div key={item.key} className="guest-row">
                          <div>
                            <div className="guest-title">{item.label}</div>
                            <div className="guest-sub">{item.sub}</div>
                          </div>

                          <div className="guest-controls">
                            <button
                              type="button"
                              onClick={() => updateGuest(item.key, -1)}
                              disabled={guests[item.key] === 0}
                            >
                              -
                            </button>

                            <span>{guests[item.key]}</span>

                            <button
                              type="button"
                              onClick={() => updateGuest(item.key, 1)}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Price Breakdown */}
                  {nights > 0 && (
                    <div className="price-breakdown">
                      <div className="price-breakdown-row">
                        <span>
                          ₹{listing.price?.toLocaleString("en-IN")} × {nights}{" "}
                          nights
                        </span>
                        <span>₹{subtotal.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="price-breakdown-row">
                        <span>Taxes (12%)</span>
                        <span>₹{taxes.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="price-breakdown-row">
                        <span>Service fee</span>
                        <span>₹{serviceFee.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="price-breakdown-total">
                        <span>Total</span>
                        <span>₹{total.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  )}

                  <button
                    className="btn btn-primary booking-submit-btn"
                    type="submit"
                  >
                    <i className="fa-solid fa-lock" />
                    {user
                      ? nights > 0
                        ? `Reserve · ₹${total.toLocaleString("en-IN")}`
                        : "Reserve"
                      : "Log in to Book"}
                  </button>
                  <p className="booking-disclaimer">You won't be charged yet</p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* map section */}
        {listing.geometry?.coordinates?.length === 2 && (
          <div style={{ marginTop: "40px" }}>
            <h3 style={{ marginBottom: "10px" }}>Where you'll be</h3>

            <div
              style={{
                position: "relative",
                height: "250px",
                width: "100%",
                borderRadius: "12px",
                overflow: "hidden",
              }}
            >
            
              <Map
                coordinates={
                  listing.geometry.coordinates
            }
             />
            </div>
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}
