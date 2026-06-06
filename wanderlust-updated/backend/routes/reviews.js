const express = require("express");
const router = express.Router();
const Review = require("../models/Review");
const Listing = require("../models/Listing");

// middleware
function requireAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ error: "Login required" });
}

// ➕ CREATE REVIEW
router.post("/:id/reviews", requireAuth, async (req, res) => {
  try {
    const { rating, comment } = req.body;

    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ error: "Listing not found" });

    const review = await Review.create({
      rating,
      comment,
      author: req.user._id,
      listing: listing._id,
    });

    await Listing.findByIdAndUpdate(req.params.id, {
      $push: { reviews: review._id },
    });

    res.status(201).json({ review });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// ❌ DELETE REVIEW
router.delete("/:id/reviews/:reviewId", requireAuth, async (req, res) => {
  try {
    const { id, reviewId } = req.params;

    await Review.findByIdAndDelete(reviewId);

    await Listing.findByIdAndUpdate(id, {
      $pull: { reviews: reviewId },
    });

    res.json({ message: "Review deleted" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete review" });
  }
});

module.exports = router;
