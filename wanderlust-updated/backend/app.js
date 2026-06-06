require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const passport = require('passport');
const cors = require('cors');
const axios = require("axios");
const path =require("path");
const authRoutes = require('./routes/auth');
const listingRoutes = require('./routes/listings');
const reviewRoutes = require("./routes/reviews");
const paymentRoutes=require("./routes/payment");
const mapRoutes= require("./routes/map");
const contactRoutes = require("./routes/contact");
const cancellationRoutes = require('./routes/cancellation');

require('./config/passport'); // configure passport strategies

const app = express();
const PORT = process.env.PORT || 8080;
const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017/wanderlust';

// ── Connect to MongoDB ──────────────────────────────────────
mongoose.connect(MONGO_URL)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ MongoDB error:', err.message); process.exit(1); });

// ── Middleware ──────────────────────────────────────────────
app.use(cors({
  origin:'http://localhost:5173',
  credentials: true,
}));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev_secret_change_in_production',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({ mongoUrl: MONGO_URL }),
  cookie: {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
}));
app.use('/uploads', express.static(path.join(__dirname, "uploads")));
app.use(passport.initialize());
app.use(passport.session());

// ── Routes ──────────────────────────────────────────────────
app.use('/', authRoutes);
app.use('/listings', listingRoutes);
app.use("/listings", reviewRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/map",mapRoutes);
app.use("/api/contact",contactRoutes);
app.use('/api', cancellationRoutes);
// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// ── Start ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
