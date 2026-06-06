const express = require("express");
const router = express.Router();
const Message = require("../models/message");

router.post("/", async (req, res) => {
  try {
    const {username, name, email, message } = req.body;

    const newMessage = new Message({ username, name, email, message });
    await newMessage.save();

    res.json({ success: true, message: "Message saved!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save message" });
  }
});

module.exports = router;