const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  price: { type: Number, required: true, min: 0 },
  location: { type: String, required: true },
  country: { type: String, required: true },
  geometry: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
    },
    coordinates: {
      type: [Number],
    },
  },
  category: {
    type: String,
    enum: ["Beach", "Mountains", "Urban Stay", "Village Stay", "Luxury"],
    required: true,
  },
  images: [
    {
      url: { type: String },
      filename: { type: String },
    },
  ],
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: "Review" }],
 
  default: [],
},
 { timestamps: true }
);

module.exports = mongoose.model("Listing", listingSchema);
