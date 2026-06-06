const mongoose = require("mongoose");

const cancellationSchema = new mongoose.Schema({
  username: String,
  email: String,
  bookingId: String,
  totalAmount: Number,
  refundAmount: Number, // ✅ added
  cancelledAt: {
    type: Date,
    default: Date.now
  }
});


module.exports = mongoose.model("Cancellation", cancellationSchema);