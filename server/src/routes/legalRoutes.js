import express from 'express';
import { answerLegalQuestion, generateSituationPlan, AI_DISCLAIMER } from '../services/aiService.js';
import { LANDMARK_CASES } from '../data/landmarkCases.js';
import { RIGHTS_CARDS } from '../data/rightsCards.js';
import { getDbStatus } from '../config/db.js';
import { EncryptedChatModel } from '../models/schemas.js';
import { localStore } from '../services/localStore.js';
import { requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.post('/qa', async (req, res) => {
  try {
    const { question, language = 'English', persona = 'citizen' } = req.body;
    if (!question || !question.trim()) {
      return res.status(400).json({ error: 'Please enter a legal question.' });
    }
    const result = await answerLegalQuestion({ question: question.trim(), language, persona });
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ error: 'Unable to process legal question: ' + err.message });
  }
});

router.post('/planner', async (req, res) => {
  try {
    const { situation, city = 'India' } = req.body;
    if (!situation || situation.trim().length < 8) {
      return res.status(400).json({ error: 'Please describe your legal situation in a few words.' });
    }
    const plan = await generateSituationPlan({ situation: situation.trim(), city });
    return res.json(plan);
  } catch (err) {
    return res.status(500).json({ error: 'Unable to generate action plan: ' + err.message });
  }
});

router.get('/cases', (req, res) => {
  const { q = '', category = 'All' } = req.query;
  const query = String(q).toLowerCase().trim();
  const cat = String(category).trim();

  const filtered = LANDMARK_CASES.filter((c) => {
    const matchesCat = cat === 'All' || c.category === cat;
    const matchesQuery =
      !query ||
      c.caseName.toLowerCase().includes(query) ||
      c.summary.toLowerCase().includes(query) ||
      c.citizenTakeaway.toLowerCase().includes(query) ||
      c.keywords.some((k) => k.toLowerCase().includes(query));
    return matchesCat && matchesQuery;
  });

  const categories = ['All', ...new Set(LANDMARK_CASES.map((c) => c.category))];
  return res.json({ cases: filtered, categories, disclaimer: AI_DISCLAIMER });
});

router.get('/rights', (req, res) => {
  const { lang = 'en' } = req.query;
  const safeLang = ['en', 'hi', 'ta'].includes(String(lang)) ? String(lang) : 'en';

  const cards = RIGHTS_CARDS.map((card) => ({
    id: card.id,
    topic: card.topic,
    badge: card.badge,
    content: card.translations[safeLang] || card.translations.en,
    availableLanguages: Object.keys(card.translations),
    quiz: card.quiz,
  }));

  return res.json({ lang: safeLang, cards, disclaimer: AI_DISCLAIMER });
});

// Privacy-First End-to-End Encrypted Chat Vault (server only stores ciphertext + IV)
router.get('/chats', requireAuth, async (req, res) => {
  try {
    const db = getDbStatus();
    const chats = db.connected
      ? await EncryptedChatModel.find({ userId: req.user.sub }).sort({ updatedAt: -1 })
      : localStore.listEncryptedChats(req.user.sub);
    return res.json({ chats });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.post('/chats', requireAuth, async (req, res) => {
  try {
    const { _id, title, ciphertext, iv, keyHint = 'client-aes-gcm-256' } = req.body;
    if (!ciphertext || !iv) {
      return res.status(400).json({ error: 'Encrypted ciphertext and iv are required.' });
    }

    const db = getDbStatus();
    let saved;
    if (db.connected) {
      if (_id) {
        saved = await EncryptedChatModel.findOneAndUpdate(
          { _id, userId: req.user.sub },
          { title, ciphertext, iv, keyHint, e2eEncrypted: true },
          { new: true }
        );
      }
      if (!saved) {
        saved = await EncryptedChatModel.create({
          userId: req.user.sub,
          title: title || 'Encrypted Legal Chat',
          ciphertext,
          iv,
          keyHint,
          e2eEncrypted: true,
        });
      }
    } else {
      saved = localStore.saveEncryptedChat({
        _id,
        userId: req.user.sub,
        title: title || 'Encrypted Legal Chat',
        ciphertext,
        iv,
        keyHint,
        e2eEncrypted: true,
      });
    }

    return res.status(201).json({ chat: saved });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

router.delete('/chats/:id', requireAuth, async (req, res) => {
  try {
    const db = getDbStatus();
    if (db.connected) {
      await EncryptedChatModel.deleteOne({ _id: req.params.id, userId: req.user.sub });
    } else {
      localStore.deleteEncryptedChat(req.params.id, req.user.sub);
    }
    return res.json({ deleted: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
