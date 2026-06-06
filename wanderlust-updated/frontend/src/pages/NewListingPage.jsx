import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Flash from "../components/Flash";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function NewListingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(null);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    country: "",
    category: "",
  });

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    const previewUrls = files.map((file) => URL.createObjectURL(file));
    setPreviews(previewUrls);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setLoading(true);
    setFlash(null);
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("location", form.location);
      formData.append("country", form.country);
      formData.append("category", form.category);
      images.forEach((img) => {
        formData.append("images", img); // MUST match backend
      });

      const res = await api.post("/listings", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/listings`, {
        state: {
          flash: { msg: "Listing created successfully!", type: "success" },
        },
      });
    } catch (err) {
      setFlash({
        msg: err.response?.data?.error || "Failed to create listing",
        type: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <>
        <Navbar />
        <div
          className="page-container"
          style={{ textAlign: "center", padding: "5rem 1rem" }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔐</div>
          <h2
            style={{
              fontFamily: "var(--font-display)",
              marginBottom: "0.5rem",
            }}
          >
            Login Required
          </h2>
          <p style={{ color: "var(--text-light)", marginBottom: "1.5rem" }}>
            You need to be logged in to create a listing.
          </p>
          <div
            style={{ display: "flex", gap: "0.8rem", justifyContent: "center" }}
          >
            <Link to="/login" className="btn btn-primary">
              Log in
            </Link>
            <Link to="/signup" className="btn btn-outline">
              Sign up
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page-container">
        <div style={{ maxWidth: 620, margin: "2rem auto" }} className="fade-in">
          <h2
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "1.8rem",
              marginBottom: "0.3rem",
            }}
          >
            List your place
          </h2>
          <p style={{ color: "var(--text-light)", marginBottom: "2rem" }}>
            Share your space with travelers from around the world
          </p>

          <Flash
            message={flash?.msg}
            type={flash?.type}
            onClose={() => setFlash(null)}
          />

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                placeholder="e.g. Cozy beachfront cottage"
                value={form.title}
                onChange={set("title")}
                required
              />
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea
                placeholder="Describe your place..."
                value={form.description}
                onChange={set("description")}
                required
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div className="form-group">
                <label>Category *</label>
                <select
                  value={form.category}
                  onChange={set("category")}
                  required
                >
                  <option value="">Select Category</option>
                  <option value="Beach">Beach</option>
                  <option value="Mountains">Mountains</option>
                  <option value="Urban Stay">Urban Stay</option>
                  <option value="Village Stay">Village Stay</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>
              <div className="form-group">
                <label>Location *</label>
                <input
                  type="text"
                  placeholder="City or area"
                  value={form.location}
                  onChange={set("location")}
                  required
                />
              </div>
              <div className="form-group">
                <label>Country *</label>
                <input
                  type="text"
                  placeholder="Country"
                  value={form.country}
                  onChange={set("country")}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Price per night (₹) *</label>
              <input
                type="number"
                placeholder="e.g. 1500"
                value={form.price}
                onChange={set("price")}
                min={100}
                required
              />
            </div>
            <div className="form-group">
              <label>Photo</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImages}
                style={{
                  padding: "0.5rem",
                  border: "1.5px solid var(--border)",
                  borderRadius: 10,
                  width: "100%",
                }}
              />
              {previews.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="preview"
                  style={{
                    width: "100%",
                    maxHeight: 200,
                    objectFit: "cover",
                    borderRadius: 10,
                    marginTop: "0.5rem",
                  }}
                />
              ))}
            </div>
            <div
              style={{ display: "flex", gap: "0.8rem", marginTop: "0.5rem" }}
            >
              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading}
                style={{
                  flex: 1,
                  justifyContent: "center",
                  padding: "0.85rem",
                }}
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" /> Creating...
                  </>
                ) : (
                  "Create Listing"
                )}
              </button>
              <Link to="/listings" className="btn btn-outline">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
