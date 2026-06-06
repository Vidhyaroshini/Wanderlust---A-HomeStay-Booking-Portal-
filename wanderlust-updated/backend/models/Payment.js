const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema({
  orderId: {
    type: String,
    required: true,
  },
  paymentId: String,
  signature: String,
  amount: {
    type: Number,
    required: true,
  },
  currency: {
    type: String,
    default: "INR",
  },
  status: {
    type: String,
    enum: ["created", "success", "failed"],
    default: "created",
  },
  bookingData: {
    listing: Object,
    checkIn: String,
    checkOut: String,
    guests: Object,
  },
}, { timestamps: true });

module.exports = mongoose.model("Payment", paymentSchema);