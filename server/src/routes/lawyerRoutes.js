import express from 'express';
import { VERIFIED_LAWYERS } from '../data/lawyersData.js';
import { getDbStatus } from '../config/db.js';
import { BookingModel } from '../models/schemas.js';
import { localStore } from '../services/localStore.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', (req, res) => {
  const { city = 'All', specialty = 'All', q = '' } = req.query;
  const search = String(q).toLowerCase().trim();

  const lawyers = VERIFIED_LAWYERS.filter((l) => {
    const matchesCity = city === 'All' || l.city.toLowerCase() === String(city).toLowerCase();
    const matchesSpec =
      specialty === 'All' || l.specialty.toLowerCase() === String(specialty).toLowerCase();
    const matchesSearch =
      !search ||
      l.name.toLowerCase().includes(search) ||
      l.bio.toLowerCase().includes(search) ||
      l.specialty.toLowerCase().includes(search);
    return matchesCity && matchesSpec && matchesSearch;
  });

  const cities = ['All', ...new Set(VERIFIED_LAWYERS.map((l) => l.city))];
  const specialties = ['All', ...new Set(VERIFIED_LAWYERS.map((l) => l.specialty))];

  return res.json({ lawyers, cities, specialties });
});

router.get('/bookings', requireAuth, async (req, res) => {
  try {
    const db = getDbStatus();
    const bookings = db.connected
      ? await BookingModel.find({ userId: req.user.sub }).sort({ createdAt: -1 })
      : localStore.listBookings(req.user.sub);
    return res.json({ bookings });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/bookings', requireAuth, async (req, res) => {
  try {
    const { lawyerId, preferredSlot, issueSummary } = req.body;
    const lawyer = VERIFIED_LAWYERS.find((l) => l.id === lawyerId);
    if (!lawyer) return res.status(404).json({ error: 'Selected advocate not found.' });
    if (!preferredSlot || !issueSummary) {
      return res.status(400).json({ error: 'Preferred slot and brief issue summary are required.' });
    }

    const payload = {
      userId: req.user.sub,
      lawyerId: lawyer.id,
      lawyerName: lawyer.name,
      specialty: lawyer.specialty,
      city: lawyer.city,
      clientName: req.user.name,
      clientEmail: req.user.email,
      preferredSlot,
      issueSummary,
    };

    const db = getDbStatus();
    const booking = db.connected
      ? await BookingModel.create(payload)
      : localStore.createBooking(payload);

    return res.status(201).json({ booking });
  } catch (err) {
    return res.status(500).json({ error: 'Booking failed: ' + err.message });
  }
});

export default router;
