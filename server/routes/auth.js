/**
 * Auth Routes — Register and Login
 */
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

const SECRET = process.env.JWT_SECRET || 'guardlens-secret-key-2024';

// In-memory user store (replace with MongoDB in production)
const users = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@demo.com',
    passwordHash: bcrypt.hashSync('password', 8),
    role: 'customer',
    createdAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Admin Ray',
    email: 'admin@demo.com',
    passwordHash: bcrypt.hashSync('admin123', 8),
    role: 'admin',
    createdAt: new Date().toISOString(),
  },
];

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'customer' } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'All fields required' });
    if (users.find(u => u.email === email)) return res.status(409).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 8);
    const user = { id: uuidv4(), name, email, passwordHash, role, createdAt: new Date().toISOString() };
    users.push(user);

    const token = signToken(user);
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email);
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

    const token = signToken(user);
    const { passwordHash: _, ...safeUser } = user;
    res.json({ token, user: safeUser });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

module.exports = router;
