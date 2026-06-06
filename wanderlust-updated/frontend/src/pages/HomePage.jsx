import { useState, useEffect, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api";

const HERO_SLIDES = [
  {
    img: "https://images.unsplash.com/photo-1744986924301-8f82393de77b?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    location: "Coorg, Karnataka",
    tagline: "Where clouds meet peaks",
  },
  {
    img: "https://plus.unsplash.com/premium_photo-1697729594707-0fc9e51c8eed?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    location: "Goa, India",
    tagline: "Crystal waters, endless skies",
  },
  {
    img: "https://th.bing.com/th/id/OIP.rcCOVyRbG73UdD5c_duQdgHaEc?w=300&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
    location: "Tirupati",
    tagline: "Sacred steps, divine destination",
  },
  {
    img: "https://th.bing.com/th/id/OIP.AVSmLu7dM3KRvh8auzPmGgHaFc?w=276&h=203&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
    location: "Chettinad, Tamil nadu",
    tagline: "Heritage whispers through every courtyard ",
  },
];

const CATEGORIES = [
  {
    label: "Beach",
    icon: "fa-umbrella-beach",
    img: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500&q=80",
  },
  {
    label: "Mountains",
    icon: "fa-mountain",
    img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80",
  },
  {
    label: "Urban Stay",
    icon: "fa-house-chimney",
    img: "https://media.istockphoto.com/id/2240891801/photo/night-time-aerial-shot-of-banerghatta-road-metro-line-in-bangalore-india.webp?a=1&b=1&s=612x612&w=0&k=20&c=4JH8aVNmtKhrC2RgCVjMStOxsj_OVHcL8dWVoT6Sl6E=",
  },
  {
    label: "Luxury",
    icon: "fa-star",
    img: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=500&q=80",
  },
  {
    label: "Treehouses",
    icon: "fa-tree",
    img: "https://media.istockphoto.com/id/1322708821/photo/a-tree-house-in-jilimili-resort-made-up-of-wooden-elements.jpg?s=612x612&w=0&k=20&c=YtypuRTbkhJJR4UPTX7XXdu9-PFr-EGUTiQRJumojmY=",
  },
  {
    label: "Village Stay",
    icon: "fa-campground",
    img: "https://images.unsplash.com/photo-1708093860147-b0d5181138c7?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8VmlsbGFnZSUyMFN0YXklMjBpbmRpYSUyMHNvdXRoJTIwaW5kaWF8ZW58MHx8MHx8fDA%3D",
  },
];

const DESTINATIONS = [
  {
    name: "Coorg",
    country: "India",
    img: "https://images.unsplash.com/photo-1744986924301-8f82393de77b?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    listings: "1,240+",
  },
  {
    name: "Goa",
    country: "India",
    img: "https://plus.unsplash.com/premium_photo-1697729594707-0fc9e51c8eed?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    listings: "860+",
  },
  {
    name: "Chettinad",
    country: "India",
    img: "https://th.bing.com/th/id/OIP.AVSmLu7dM3KRvh8auzPmGgHaFc?w=276&h=203&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
    listings: "520+",
  },
  {
    name: "Mysuru",
    country: "India",
    img: "https://images.unsplash.com/photo-1600112356915-089abb8fc71a?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8bXlzdXJ1fGVufDB8fDB8fHww",
    listings: "430+",
  },
  {
    name: "Bengaluru",
    country: "India",
    img: "https://media.istockphoto.com/id/1382384282/photo/bangalore-or-bengaluru.webp?a=1&b=1&s=612x612&w=0&k=20&c=j9jKtYxzHAHjodEQYuVPvQKPAlXvjCzx_TvqLh6BmKM=",
    listings: "390+",
  },
  {
    name: "Mumbai",
    country: "India",
    img: "https://images.unsplash.com/photo-1598434192043-71111c1b3f41?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fE11bWJhaXxlbnwwfHwwfHx8MA%3D%3D",
    listings: "2,100+",
  },
];

const TESTIMONIALS = [
  {
    text: "Found the most beautiful treehouse in Bali. Wanderlust made booking so seamless!",
    name: "Priya M.",
    location: "Mumbai, India",
    avatar: "P",
    color: "#FF385C",
  },
  {
    text: "The mountain cabin was exactly as described. Will definitely book again through Wanderlust.",
    name: "James K.",
    location: "London, UK",
    avatar: "J",
    color: "#00A699",
  },
  {
    text: "Amazing luxury villa at a fair price. The host was verified and super helpful.",
    name: "Sofia R.",
    location: "Madrid, Spain",
    avatar: "S",
    color: "#FC642D",
  },
];

export default function HomePage() {
  const [heroSearch, setHeroSearch] = useState("");
  const [featured, setFeatured] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [slide, setSlide] = useState(0);
  const navigate = useNavigate();
  const slideRef = useRef(null);

  useEffect(() => {
    api
      .get("/listings")
      .then((res) => setFeatured((res.data.listings || []).slice(0, 6)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = setInterval(
      () => setSlide((s) => (s + 1) % HERO_SLIDES.length),
      5500,
    );
    return () => clearInterval(t);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (heroSearch.trim()) {
      navigate(`/listings?search=${encodeURIComponent(heroSearch.trim())}`);
    } else {
      navigate(`/listings`);
    }
  };

  const current = HERO_SLIDES[slide];

  return (
    <>
      <Navbar />

      {/* ── Hero Slideshow ── */}
      <section className="hero hero-v2" ref={slideRef}>
        {HERO_SLIDES.map((s, i) => (
          <div
            key={i}
            className={`hero-slide${i === slide ? " active" : ""}`}
            style={{ backgroundImage: `url(${s.img})` }}
          />
        ))}
        <div className="hero-overlay-v2" />

        <div className="hero-content-v2">
          <div className="hero-slide-location fade-in" key={slide + "loc"}>
            <i
              className="fa-solid fa-location-dot"
              style={{ color: "var(--primary)" }}
            />
            {current.location}
          </div>
          <h1 className="hero-title-v2" key={slide + "title"}>
            {current.tagline.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="hero-accent">
              {current.tagline.split(" ").slice(-1)}
            </span>
          </h1>
          <p className="hero-sub-v2">
            Discover hand-picked stays across 120+ countries
          </p>

          {/* Search Card */}
          <div className="hero-search-card">
            <form className="hero-search-row" onSubmit={handleSearch}>
              <div className="hero-search-group">
                <label>
                  <i className="fa-solid fa-location-dot" /> Destination
                </label>
                <input
                  type="text"
                  placeholder="Where to?"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                />
              </div>

              <button type="submit" className="hero-search-btn-v2">
                <i className="fa-solid fa-magnifying-glass" />
                <span>Search</span>
              </button>
            </form>
          </div>

          {/* Quick tags */}
          <div className="hero-tags">
            {["Coorg", "Goa", "Tirupati", "Bengaluru", "Mysuru"].map((tag) => (
              <button
                key={tag}
                className="hero-tag"
                onClick={() => navigate(`/listings?search=${tag}`)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Slide dots */}
        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={`hero-dot${i === slide ? " active" : ""}`}
              onClick={() => setSlide(i)}
            />
          ))}
        </div>

        {/* Stats bar */}
        <div className="hero-stats visible">
          {[
            { val: "10K+", label: "Unique Stays" },
            { val: "120+", label: "Countries" },
            { val: "4.9★", label: "Avg Rating" },
            { val: "50K+", label: "Happy Guests" },
          ].map((s) => (
            <div key={s.label} className="hero-stat">
              <strong>{s.val}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── Category Tabs ── */}
      <div className="categories-bar">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.label}
            className={`category-item${activeCategory === cat.label ? " active" : ""}`}
            onClick={() => {
              setActiveCategory(
                cat.label === activeCategory ? null : cat.label,
              );
              navigate(`/listings?search=${encodeURIComponent(cat.label)}`);
            }}
          >
            <i className={`fa-solid ${cat.icon}`} />
            {cat.label}
          </div>
        ))}
      </div>

      {/* ── Popular Destinations ── */}
      <div className="page-container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Popular Destinations</h2>
            <p className="section-sub">
              Trending places travellers love right now
            </p>
          </div>
          <Link to="/listings" className="btn btn-outline btn-sm view-all">
            View all <i className="fa-solid fa-arrow-right" />
          </Link>
        </div>
        <div className="destinations-grid">
          {DESTINATIONS.map((dest, i) => (
            <div
              key={dest.name}
              className={`destination-card fade-in${i === 0 ? " destination-card-big" : ""}`}
              onClick={() =>
                navigate(`/listings?search=${encodeURIComponent(dest.name)}`)
              }
            >
              <img
                src={dest.img}
                alt={dest.name}
                onError={(e) => {
                  e.target.src = DESTINATIONS[0].img;
                }}
              />
              <div className="destination-card-overlay">
                <div className="destination-card-info">
                  <div className="destination-card-name">{dest.name}</div>
                  <div className="destination-card-country">{dest.country}</div>
                  <div className="destination-card-count">
                    {dest.listings} stays
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Explore by Category Cards ── */}
      <div className="page-container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Explore by Type</h2>
            <p className="section-sub">Pick a vibe, we'll find the place</p>
          </div>
        </div>
        <div className="category-cards-grid">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.label}
              className="category-card fade-in"
              onClick={() =>
                navigate(`/listings?search=${encodeURIComponent(cat.label)}`)
              }
            >
              <img src={cat.img} alt={cat.label} />
              <div className="category-card-label">
                <i
                  className={`fa-solid ${cat.icon}`}
                  style={{ marginRight: "0.4rem" }}
                />
                {cat.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Featured Listings ── */}
      {featured.length > 0 && (
        <div className="page-container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Places</h2>
              <p className="section-sub">Hand-picked stays our guests love</p>
            </div>
            <Link to="/listings" className="btn btn-outline btn-sm">
              View all <i className="fa-solid fa-arrow-right" />
            </Link>
          </div>
          <div className="listings-grid" style={{ padding: 0 }}>
            {featured.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </div>
        </div>
      )}

      {/* ── Why Wanderlust ── */}
      <div className="why-section">
        <div className="page-container">
          <div
            className="section-header"
            style={{ justifyContent: "center", textAlign: "center" }}
          >
            <div>
              <h2 className="section-title">Why Wanderlust?</h2>
              <p className="section-sub">We go the extra mile so you can too</p>
            </div>
          </div>
          <div className="why-grid">
            {[
              {
                icon: "fa-shield-halved",
                title: "Secure Booking",
                desc: "End-to-end encrypted payments. Your data is always protected.",
                color: "#FF385C",
              },
              {
                icon: "fa-headset",
                title: "24/7 Support",
                desc: "Round-the-clock help from real humans — not bots.",
                color: "#00A699",
              },
              {
                icon: "fa-globe",
                title: "Global Stays",
                desc: "10,000+ unique stays across 120+ countries.",
                color: "#FC642D",
              },
              {
                icon: "fa-heart",
                title: "Trusted Hosts",
                desc: "Every host is verified for your peace of mind.",
                color: "#7B0051",
              },
            ].map((item) => (
              <div key={item.title} className="why-card fade-in">
                <div
                  className="why-icon"
                  style={{ background: item.color + "18", color: item.color }}
                >
                  <i className={`fa-solid ${item.icon}`} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Testimonials ── */}
      <div className="page-container">
        <div
          className="section-header"
          style={{ justifyContent: "center", textAlign: "center" }}
        >
          <div>
            <h2 className="section-title">What Our Guests Say</h2>
            <p className="section-sub">Real stories from real travellers</p>
          </div>
        </div>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="testimonial-card fade-in">
              <div className="testimonial-stars">
                {"★★★★★".split("").map((s, j) => (
                  <span key={j}>{s}</span>
                ))}
              </div>
              <p className="testimonial-text">"{t.text}"</p>
              <div className="testimonial-author">
                <div
                  className="testimonial-avatar"
                  style={{ background: t.color }}
                >
                  {t.avatar}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>
                    {t.name}
                  </div>
                  <div
                    style={{ fontSize: "0.78rem", color: "var(--text-light)" }}
                  >
                    {t.location}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── CTA Banner ── */}
      <div className="page-container" style={{ marginBottom: "3rem" }}>
        <div className="cta-banner">
          <div>
            <h2>Ready to host?</h2>
            <p>
              Earn extra income by sharing your space with travellers worldwide.
            </p>
          </div>
          <Link to="/listings/new" className="btn btn-white">
            List your place <i className="fa-solid fa-arrow-right" />
          </Link>
        </div>
      </div>

      <Footer />
    </>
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

function ListingCard({ listing }) {
  const navigate = useNavigate();
  const [wished, setWished] = useState(false);
  const fallback = getListingFallback(listing._id);
  return (
    <div
      className="listing-card fade-in"
      onClick={() => navigate(`/listings/${listing._id}`)}
    >
      <div className="listing-card-img">
        <img
          src={
            listing.images?.length
              ? listing.images[0].url
              : fallback
          }
          alt={listing.title}
          onError={(e) => {
            e.target.src = fallback;
          }}
        />
        <button
          className="listing-card-wishlist"
          onClick={(e) => {
            e.stopPropagation();
            setWished((w) => !w);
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
