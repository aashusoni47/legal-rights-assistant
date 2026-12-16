import express from 'express';
import multer from 'multer';
import {
  extractTextFromUpload,
  analyzeLegalDocument,
  generateLegalDraftText,
  buildPdfBuffer,
  buildDocxBuffer,
} from '../services/documentService.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /\.(pdf|docx|txt)$/i.test(file.originalname);
    if (!allowed) {
      return cb(new Error('Only PDF, DOCX, and TXT files are supported.'));
    }
    return cb(null, true);
  },
});

router.post('/analyze', upload.single('document'), async (req, res) => {
  try {
    const documentType = req.body.documentType || 'Rental Agreement / Contract';
    let text = req.body.text || '';

    if (req.file) {
      text = await extractTextFromUpload(req.file);
    }

    const analysis = await analyzeLegalDocument({ text, documentType });
    return res.json({
      fileName: req.file ? req.file.originalname : 'Pasted Text',
      extractedPreview: text.slice(0, 600),
      analysis,
    });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

router.post('/draft', async (req, res) => {
  try {
    const { templateType = 'Legal Notice', details = {} } = req.body;
    const draft = await generateLegalDraftText({ templateType, details });
    return res.json(draft);
  } catch (err) {
    return res.status(500).json({ error: 'Draft generation failed: ' + err.message });
  }
});

router.post('/export/pdf', async (req, res) => {
  try {
    const { title = 'Legal Document Draft', content = '' } = req.body;
    if (!content.trim()) return res.status(400).json({ error: 'Draft content is required.' });
    const buffer = await buildPdfBuffer({ title, content });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="nyayasetu-draft.pdf"');
    return res.send(buffer);
  } catch (err) {
    return res.status(500).json({ error: 'PDF export failed: ' + err.message });
  }
});

router.post('/export/docx', async (req, res) => {
  try {
    const { title = 'Legal Document Draft', content = '' } = req.body;
    if (!content.trim()) return res.status(400).json({ error: 'Draft content is required.' });
    const buffer = await buildDocxBuffer({ title, content });
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    );
    res.setHeader('Content-Disposition', 'attachment; filename="nyayasetu-draft.docx"');
    return res.send(buffer);
  } catch (err) {
    return res.status(500).json({ error: 'DOCX export failed: ' + err.message });
  }
});

export default router;
