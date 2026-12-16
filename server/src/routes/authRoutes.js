import express from 'express';
import { getDbStatus } from '../config/db.js';
import { UserModel } from '../models/schemas.js';
import { localStore } from '../services/localStore.js';
import { hashPassword, verifyPassword, signToken, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, persona = 'citizen', city = 'Delhi' } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: 'Name, valid email, and password (min 6 chars) are required.' });
    }

    const db = getDbStatus();
    const passwordHash = await hashPassword(password);

    let user;
    if (db.connected) {
      const existing = await UserModel.findOne({ email: email.toLowerCase() });
      if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });
      user = await UserModel.create({ name, email, passwordHash, persona, city });
    } else {
      const existing = localStore.findUserByEmail(email);
      if (existing) return res.status(409).json({ error: 'An account with this email already exists.' });
      user = localStore.createUser({ name, email, passwordHash, persona, city });
    }

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: { id: String(user._id), name: user.name, email: user.email, persona: user.persona, city: user.city },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Registration failed: ' + err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const db = getDbStatus();
    const user = db.connected
      ? await UserModel.findOne({ email: email.toLowerCase() })
      : localStore.findUserByEmail(email);

    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = signToken(user);
    return res.json({
      token,
      user: { id: String(user._id), name: user.name, email: user.email, persona: user.persona, city: user.city },
    });
  } catch (err) {
    return res.status(500).json({ error: 'Login failed: ' + err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const db = getDbStatus();
    const user = db.connected
      ? await UserModel.findById(req.user.sub).select('-passwordHash')
      : localStore.findUserById(req.user.sub);

    if (!user) return res.status(404).json({ error: 'User not found.' });
    return res.json({
      user: { id: String(user._id), name: user.name, email: user.email, persona: user.persona, city: user.city },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
