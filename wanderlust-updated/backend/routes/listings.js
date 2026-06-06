const express = require("express");
const Listing = require("../models/Listing");
const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../cloudinary");
const axios = require("axios");

const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "wanderlust_DEV",
    allowed_formats: ["jpg", "png", "jpeg", "webp"],
  },
});

const upload = multer({ storage });
const router = express.Router();

// Middleware: require login
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: "You must be logged in to do that" });
}

// ── GET /listings — all listings ──────────────────────────
router.get("/", async (req, res) => {
  try {
    const listings = await Listing.find().sort({ createdAt: -1 });
    res.json({ listings });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch listings" });
  }
});

// ── POST /listings — create ────────────────────────────────
router.post("/", requireAuth, upload.array("images", 5), async (req, res) => {
  const { title, description, price, location, country, category } = req.body;

  if (!title || !price || !location || !country || !category)
    return res.status(400).json({ error: "Required fields missing" });

  try {
    const images =
      req.files?.map((file) => ({
        url: file.path, // Cloudinary URL
        filename: file.filename, // public_id
      })) || [];
    console.log("location", location);
    const geoRes = await axios.get(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${location}.json`,
      {
        params: {
          access_token: process.env.MAPBOX_TOKEN,
          limit: 1,
        },
      },
    );

    console.log("FULL RESPONSE:", geoRes.data);

    if (!geoRes.data.features.length) {
      console.log(" No results from Mapbox");
      return res.status(400).json({ error: "Invalid location" });
    }
    const coordinates = geoRes.data.features[0].center;
    const listing = await Listing.create({
      title,
      description,
      price,
      location,
      country,
      category,
      images, //  array
      owner: req.user._id,
      geometry: {
        type: "Point",
        coordinates: coordinates,
      },
    });

    res.status(201).json({ listing });
  } catch (err) {
    res.status(500).json({ error: "Failed to create listing" });
  }
});

// ── GET /listings/:id — single listing ────────────────────
router.get("/:id", async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate("owner", "username")
      .populate({
        path: "reviews",
        populate: { path: "author", select: "username" },
      });
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    res.json({ listing });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch listing" });
  }
});

// ── PUT /listings/:id — update ─────────────────────────────
router.put("/:id", requireAuth, upload.array("images", 5), async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (!listing.owner.equals(req.user._id))
      return res
        .status(403)
        .json({ error: "You are not the owner of this listing" });

    listing.title = req.body.title;
    listing.description = req.body.description;
    listing.price = req.body.price;
    listing.location = req.body.location;
    listing.country = req.body.country;
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map((file) => ({
        url: file.path,
        filename: file.filename,
      }));
      listing.images = [...listing.images, ...newImages];
    }
    await listing.save();
    res.json({ listing, message: "Listing updated!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update listing" });
  }
});

// ── DELETE /listings/:id ───────────────────────────────────
router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });
    if (!listing.owner.equals(req.user._id))
      return res
        .status(403)
        .json({ error: "You are not the owner of this listing" });

    for (let img of listing.images) {
      if (img.url.includes("res.cloudinary.com")) {
        await cloudinary.uploader.destroy(img.filename);
      }
    }

    await listing.deleteOne();
    res.json({ message: "Listing deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete listing" });
  }
});

module.exports = router;
