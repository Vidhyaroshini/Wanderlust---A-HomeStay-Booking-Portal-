import { useState, useEffect } from "react";
import {
  useNavigate,
  useSearchParams,
  useLocation,
  Link,
} from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Flash from "../components/Flash";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function ListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [flash, setFlash] = useState(null);
  const [backendDown, setBackendDown] = useState(false);
  const [search, setSearch] = useState("");
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search");
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  // const guests = params.get("guests");
  
useEffect(() => {
  if (location.state?.flash) {
    setFlash(location.state.flash);
    window.history.replaceState({}, document.title);
  }
}, [location.state]);
  useEffect(() => {
    const q = searchParams.get("search");
    setSearch(q || "");
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    setBackendDown(false);
    api
      .get("/listings")
      .then((res) => {
        setListings(res.data.listings || []);
        
      })
      .catch((err) => {
        if (err.isNetworkError) {
          setBackendDown(true);
        } else {
          setFlash({
            msg: err.response?.data?.error || "Failed to load listings.",
            type: "danger",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = listings.filter((l) => {
    if (!search) return true;

    const searchLower = search.toLowerCase();

    return (
      l.title?.toLowerCase().includes(searchLower) ||
      l.location?.toLowerCase().includes(searchLower) ||
      l.country?.toLowerCase().includes(searchLower) ||
      l.category?.toLowerCase().includes(searchLower) // ✅ NEW
    );
  });
  return (
    <>
      <Navbar search={search} setSearch={setSearch} />

      <div className="page-container">
        <Flash
          message={flash?.msg}
          type={flash?.type}
          onClose={() => setFlash(null)}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            margin: "1.5rem 0 0.5rem",
            flexWrap: "wrap",
            gap: "0.8rem",
          }}
        >
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.6rem",
              fontWeight: 700,
            }}
          >
            {search ? `Results for "${search}"` : "All Listings"}
            {!loading && !backendDown && (
              <span
                style={{
                  fontSize: "1rem",
                  fontWeight: 400,
                  color: "var(--text-light)",
                  marginLeft: "0.6rem",
                }}
              >
                ({filtered.length})
              </span>
            )}
          </h2>
          <Link to="/listings/new" className="btn btn-primary btn-sm">
            <i className="fa-solid fa-plus" /> New Listing
          </Link>
        </div>

        {loading ? (
          <div className="spinner-wrap">
            <div className="spinner" />
          </div>
        ) : backendDown ? (
          <BackendDownState onRetry={() => window.location.reload()} />
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "5rem 1rem" }}>
            <i
              className="fa-solid fa-house-circle-xmark"
              style={{
                fontSize: "3rem",
                color: "var(--border)",
                marginBottom: "1rem",
              }}
            />
            <p style={{ color: "var(--text-light)", marginBottom: "1rem" }}>
              No listings found.
            </p>
            {search && (
              <button className="btn btn-outline" onClick={() => setSearch("")}>
                Clear search
              </button>
            )}
          </div>
        ) : (
          <div
            className="listings-grid"
            style={{ padding: 0, margin: "1rem 0" }}
          >
            {filtered.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                navigate={navigate}
              />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}

function BackendDownState({ onRetry }) {
  return (
    <div className="backend-down-state">
      <div className="backend-down-icon">
        <i className="fa-solid fa-plug-circle-xmark" />
      </div>
      <h3>Backend not connected</h3>
      <p>
        The app can't reach the server at <code>localhost:8080</code>.<br />
        Make sure your backend is running, then try again.
      </p>
      <div className="backend-down-steps">
        <div className="step">
          <span className="step-num">1</span>
          <span>
            Open a terminal inside the <code>backend/</code> folder
          </span>
        </div>
        <div className="step">
          <span className="step-num">2</span>
          <span>
            Run <code>npm install</code> then <code>npm start</code>
          </span>
        </div>
        <div className="step">
          <span className="step-num">3</span>
          <span>
            Make sure your <code>.env</code> has a valid <code>MONGO_URL</code>
          </span>
        </div>
      </div>
      <button className="btn btn-primary" onClick={onRetry}>
        <i className="fa-solid fa-rotate-right" /> Retry
      </button>
    </div>
  );
}

const FALLBACK_IMAGES = [
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600",
  "https://images.unsplash.com/photo-1510798831971-661eb04b3739?w=600",
  "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600",
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600",
  "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600",
];

function getListingFallback(id) {
  if (!id) return FALLBACK_IMAGES[0];
  const idx =
    id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0) %
    FALLBACK_IMAGES.length;
  return FALLBACK_IMAGES[idx];
}

function ListingCard({ listing, navigate }) {
  const { user } = useAuth();
  const [wished, setWished] = useState(false);
  const toggleWishlist = () => {
    if (!user) return;

    const key = `wishlist_${user._id}`;
    const existing = JSON.parse(localStorage.getItem(key) || "[]");

    const alreadyExists = existing.find((item) => item._id === listing._id);

    let updated;

    if (alreadyExists) {
      updated = existing.filter((item) => item._id !== listing._id);
      setWished(false);
    } else {
      updated = [
        ...existing,
        {
          ...listing,
          image: listing.images?.[0]?.url || null, // important fix
        },
      ];
      setWished(true);
    }

    localStorage.setItem(key, JSON.stringify(updated));
  };

  useEffect(() => {
    if (!user) return;

    const key = `wishlist_${user._id}`;
    const existing = JSON.parse(localStorage.getItem(key) || "[]");

    const alreadyExists = existing.find((item) => item._id === listing._id);

    setWished(!!alreadyExists);
  }, [user, listing._id]);

  const fallback = getListingFallback(listing._id);
  return (
    <div
      className="listing-card fade-in"
      onClick={() => navigate(`/listings/${listing._id}`)}
    >
      <div className="listing-card-img">
        <img
          src={listing.images?.length ? listing.images[0].url : fallback}
          alt={listing.title}
          onError={(e) => {
            e.target.src = fallback;
          }}
        />
        <button
          className="listing-card-wishlist"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist();
          }}
        >
          <i
            className={wished ? "fa-solid fa-heart" : "fa-regular fa-heart"}
            style={{ color: wished ? "#FF385C" : "#fff" }}
          />
        </button>
      </div>
      <div className="listing-card-info">
        <div className="listing-card-title">{listing.title}</div>
        <div className="listing-card-location">
          <i
            className="fa-solid fa-location-dot"
            style={{ marginRight: "0.3rem", color: "var(--primary)" }}
          />
          {listing.location}, {listing.country}
        </div>
        <div className="listing-card-price">
          <strong>₹{listing.price?.toLocaleString("en-IN")}</strong>
          <span> / night</span>
        </div>
      </div>
    </div>
  );
}
