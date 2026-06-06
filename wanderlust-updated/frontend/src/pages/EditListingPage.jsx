import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Flash from "../components/Flash";
import { useAuth } from "../context/AuthContext";
import api from "../api";

export default function EditListingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [imageFiles, setImageFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    price: "",
    location: "",
    country: "",
  });

  useEffect(() => {
    api
      .get(`/listings/${id}`)
      .then((res) => {
        const l = res.data.listing;
        setForm({
          title: l.title || "",
          description: l.description || "",
          price: l.price || "",
          location: l.location || "",
          country: l.country || "",
        });
        setExistingImages(l.images || []);
        setPreviews(
          l.images?.length
            ? l.images.map((img) => img.url)
            : l.image
              ? [`http://localhost:8080${l.image.url}`]
              : [],
        );
      })
      .catch(() => setFlash({ msg: "Could not load listing", type: "danger" }))
      .finally(() => setFetchLoading(false));
  }, [id]);

  const set = (field) => (e) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleImage = (e) => {
    const files = Array.from(e.target.files);

    if (files.length + imageFiles.length > 5) {
      setFlash({ msg: "You can upload max 5 images", type: "danger" });
      return;
    }

    setImageFiles((prev) => [...prev, ...files]);

    const previewUrls = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...previewUrls]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFlash(null);
    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("price", form.price);
      formData.append("location", form.location);
      formData.append("country", form.country);
      imageFiles.forEach((file) => {
        formData.append("images", file);
      });
      await api.put(`/listings/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      navigate(`/listings/${id}`, {
        state: { flash: { msg: "Listing updated!", type: "success" } },
      });
    } catch (err) {
      setFlash({
        msg: err.response?.data?.error || "Failed to update listing",
        type: "danger",
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading)
    return (
      <>
        <Navbar />
        <div className="spinner-wrap">
          <div className="spinner" />
        </div>
      </>
    );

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
            Edit Listing
          </h2>
          <p style={{ color: "var(--text-light)", marginBottom: "2rem" }}>
            Update your listing details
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
                value={form.title}
                onChange={set("title")}
                required
              />
            </div>
            <div className="form-group">
              <label>Description *</label>
              <textarea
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
                <label>Location *</label>
                <input
                  type="text"
                  value={form.location}
                  onChange={set("location")}
                  required
                />
              </div>
              <div className="form-group">
                <label>Country *</label>
                <input
                  type="text"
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
                value={form.price}
                onChange={set("price")}
                min={100}
                required
              />
            </div>
            <div className="form-group">
              <label>Photo (leave empty to keep current)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImage}
                style={{
                  padding: "0.5rem",
                  border: "1.5px solid var(--border)",
                  borderRadius: 10,
                  width: "100%",
                }}
              />
              {previews.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginTop: "10px",
                  }}
                >
                  {previews.map((p, i) => (
                    <img
                      key={i}
                      src={p}
                      alt="preview"
                      style={{
                        width: "120px",
                        height: "80px",
                        objectFit: "cover",
                        borderRadius: "8px",
                      }}
                    />
                  ))}
                </div>
              )}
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
                    <i className="fa-solid fa-spinner fa-spin" /> Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </button>
              <Link to={`/listings/${id}`} className="btn btn-outline">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
