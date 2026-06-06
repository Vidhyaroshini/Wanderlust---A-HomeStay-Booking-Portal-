const express = require('express');
const router = express.Router();
const Cancellation = require('../models/Cancellation');

router.post('/cancel-booking', async (req, res) => {
  const { username, email, bookingId, totalAmount, checkIn } = req.body;

  try {
    const now = new Date();
    const checkInDate = new Date(checkIn);

    // 🔥 Create cutoff: 1 day before check-in at 12:00 PM
    const cutoff = new Date(checkInDate);
    cutoff.setDate(cutoff.getDate() - 1);
    cutoff.setHours(12, 0, 0, 0);

    let refundAmount = 0;

    if (now < cutoff) {
      refundAmount = totalAmount; // ✅ full refund
    } else {
      refundAmount = 0; // ❌ no refund
    }

    // 🔍 Debug logs (optional)
    console.log("NOW:", now);
    console.log("CHECK-IN:", checkInDate);
    console.log("CUTOFF:", cutoff);
    console.log("REFUND:", refundAmount);

    // ✅ Save to DB
    const cancellation = new Cancellation({
      username,
      email,
      bookingId,
      totalAmount,
      refundAmount
    });

    await cancellation.save();

    res.status(200).json({
      message: 'Booking cancelled successfully',
      refundAmount
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Cancellation failed' });
  }
});

module.exports = router;