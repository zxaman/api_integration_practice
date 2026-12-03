const express = require('express');
const db = require('../db');
const { hashPassword, verifyPassword, signToken } = require('../utils/auth');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/auth/register
 * Register a new user and return a JWT access token.
 */
router.post('/register', (req, res) => {
  const { name, email, password } = req.body || {};
  const errors = {};

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    errors.name = 'Name is required and must be between 2 and 80 characters';
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim().toLowerCase())) {
    errors.email = 'A valid email address is required';
  }

  if (typeof password !== 'string' || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({
      success: false,
      message: 'An account with this email already exists',
      errors: { email: 'Email is already registered' },
    });
  }

  const now = new Date().toISOString();
  const passwordHash = hashPassword(password);

  const result = db
    .prepare(
      `INSERT INTO users (name, email, passwordHash, role, createdAt)
       VALUES (?, ?, ?, 'member', ?)`
    )
    .run(name.trim(), normalizedEmail, passwordHash, now);

  const user = db
    .prepare('SELECT id, name, email, role, createdAt FROM users WHERE id = ?')
    .get(result.lastInsertRowid);

  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  return res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      user,
      token,
    },
  });
});

/**
 * POST /api/auth/login
 * Authenticate with email & password and receive a JWT access token.
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const errors = {};

  if (typeof email !== 'string' || email.trim() === '') {
    errors.email = 'Email is required';
  }
  if (typeof password !== 'string' || password === '') {
    errors.password = 'Password is required';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const userRow = db
    .prepare('SELECT id, name, email, passwordHash, role, createdAt FROM users WHERE email = ?')
    .get(normalizedEmail);

  if (!userRow || !verifyPassword(password, userRow.passwordHash)) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const { passwordHash, ...user } = userRow;
  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  return res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user,
      token,
    },
  });
});

/**
 * GET /api/auth/me
 * Protected route: returns the currently authenticated user's profile.
 */
router.get('/me', requireAuth, (req, res) => {
  return res.status(200).json({
    success: true,
    data: req.user,
  });
});

module.exports = router;
