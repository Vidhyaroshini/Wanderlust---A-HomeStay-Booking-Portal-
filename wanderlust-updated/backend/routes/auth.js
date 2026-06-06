const express = require('express');
const passport = require('passport');
const User = require('../models/User');

const router = express.Router();

// ── GET /me — return currently logged-in user ──────────────
router.get('/me', (req, res) => {
  if (!req.isAuthenticated()) return res.status(401).json({ user: null });
  const { _id, username, email } = req.user;
  res.json({ user: { _id, username, email } });
});

// ── POST /signup ───────────────────────────────────────────
router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password)
    return res.status(400).json({ error: 'All fields are required' });

  if (password.length < 6)
    return res.status(400).json({ error: 'Password must be at least 6 characters' });

  try {
    // Check for duplicates with a helpful message
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      const field = existingUser.username === username ? 'Username' : 'Email';
      return res.status(409).json({ error: `${field} is already taken` });
    }

    const user = await User.create({ username, email, password });

    // Auto-login after signup
    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: 'Login after signup failed' });
      const { _id, username: u, email: e } = user;
      res.status(201).json({
        message: `Welcome to Wanderlust, ${u}!`,
        user: { _id, username: u, email: e },
      });
    });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(409).json({ error: `${field} is already taken` });
    }
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// ── POST /login ────────────────────────────────────────────
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return res.status(500).json({ error: 'Internal error' });
    if (!user) return res.status(401).json({ error: info?.message || 'Invalid credentials' });

    req.login(user, (err) => {
      if (err) return res.status(500).json({ error: 'Login failed' });
      const { _id, username, email } = user;
      res.json({ message: `Welcome back, ${username}!`, user: { _id, username, email } });
    });
  })(req, res, next);
});

// ── GET /logout ────────────────────────────────────────────
router.get('/logout', (req, res) => {
  req.logout(err => {
    if (err) return res.status(500).json({ error: 'Logout failed' });
    res.json({ message: 'Logged out successfully' });
  });
});

module.exports = router;
