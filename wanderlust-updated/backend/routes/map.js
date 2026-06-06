const express = require("express");
const router = express.Router();
const axios = require("axios");

// Geocode route
router.get("/geocode", async (req, res) => {
  const { place } = req.query;

  try {
    const response = await axios.get(
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${place}.json`,
      {
        params: {
          access_token: process.env.MAPBOX_TOKEN,
          limit: 1
        }
      }
    );

    res.json(response.data);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: "Geocoding failed" });
  }
});

module.exports = router;