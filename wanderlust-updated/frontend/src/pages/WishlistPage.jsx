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
];

function getFallback(id) {
  if (!id) return FALLBACK_IMAGES[0];
  const idx =
    id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) %
    FALLBACK_IMAGES.length;
  return FALLBACK_IMAGES[idx];
}

export default function WishlistPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    const stored = JSON.parse(
      localStorage.getItem(`wishlist_${user._id}`) || "[]",
    );
    setWishlist(stored);
  }, [user, navigate]);

  const removeFromWishlist = (listingId) => {
    const updated = wishlist.filter((w) => w._id !== listingId);
    setWishlist(updated);
    localStorage.setItem(`wishlist_${user._id}`, JSON.stringify(updated));
  };

  return (
    <>
      <Navbar />
      <div
        className="page-container fade-in"
        style={{ minHeight: "calc(100vh - 72px - 80px)" }}
      >
        <div className="bookings-page-header">
          <div>
            <h1 className="bookings-page-title">
              <i
                className="fa-solid fa-heart"
                style={{ color: "var(--primary)", marginRight: "0.6rem" }}
              />
              My Wishlist
            </h1>
            <p style={{ color: "var(--text-light)", marginTop: "0.3rem" }}>
              {wishlist.length === 0
                ? "Save places you love for later"
                : `${wishlist.length} saved place${wishlist.length !== 1 ? "s" : ""}`}
            </p>
          </div>
          <Link to="/listings" className="btn btn-primary">
            <i className="fa-solid fa-magnifying-glass" /> Discover more
          </Link>
        </div>

        {wishlist.length === 0 ? (
          <div className="bookings-empty">
            <div className="bookings-empty-icon">
              <i className="fa-regular fa-heart" />
            </div>
            <h3>Nothing saved yet</h3>
            <p>Tap the heart icon on any listing to save it here for later.</p>
            <Link
              to="/listings"
              className="btn btn-primary"
              style={{ marginTop: "1.2rem" }}
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="listings-grid" style={{ padding: 0 }}>
            {wishlist.map((listing) => {
              const fallback = getFallback(listing._id);
              return (
                <div
                  key={listing._id}
                  className="listing-card fade-in"
                  style={{ position: "relative" }}
                >
                  <div
                    className="listing-card-img"
                    onClick={() => navigate(`/listings/${listing._id}`)}
                  >
                    <img
                       src={listing.image || fallback}
                      alt={listing.title}
                      onError={(e) => {
                        e.target.src = fallback;
                      }}
                    />
                    <button
                      className="listing-card-wishlist"
                      style={{ background: "rgba(255,56,92,0.85)" }}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFromWishlist(listing._id);
                      }}
                      title="Remove from wishlist"
                    >
                      <i
                        className="fa-solid fa-heart"
                        style={{ color: "#fff" }}
                      />
                    </button>
                  </div>
                  <div
                    className="listing-card-info"
                    onClick={() => navigate(`/listings/${listing._id}`)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="listing-card-title">{listing.title}</div>
                    <div className="listing-card-location">
                      <i
                        className="fa-solid fa-location-dot"
                        style={{
                          marginRight: "0.3rem",
                          color: "var(--primary)",
                        }}
                      />
                      {listing.location}, {listing.country}
                    </div>
                    <div className="listing-card-price">
                      <strong>₹{listing.price?.toLocaleString("en-IN")}</strong>
                      <span> / night</span>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "0 0.9rem 0.9rem",
                      display: "flex",
                      gap: "0.5rem",
                    }}
                  >
                    <Link
                      to={`/listings/${listing._id}`}
                      className="btn btn-primary btn-sm"
                      style={{ flex: 1, justifyContent: "center" }}
                    >
                      Book now
                    </Link>
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() => removeFromWishlist(listing._id)}
                      title="Remove"
                    >
                      <i className="fa-solid fa-trash" />
                    </button>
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
