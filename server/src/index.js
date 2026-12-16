import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env, hasLiveAI } from './config/env.js';
import { connectDatabase, getDbStatus } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import legalRoutes from './routes/legalRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import lawyerRoutes from './routes/lawyerRoutes.js';

const app = express();

const allowedOrigins = env.clientOrigin
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

// Security headers & rate limiting
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes('*') || allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '4mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 250,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests from this IP. Please try again in a few minutes.' },
});

app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  const db = getDbStatus();
  res.json({
    status: 'ok',
    service: 'NyayaSetu Legal Rights API',
    database: db,
    aiProvider: hasLiveAI() || 'curated-legal-engine',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/lawyers', lawyerRoutes);

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

async function start() {
  await connectDatabase();
  app.listen(env.port, () => {
    console.log(`[Server] NyayaSetu API running at http://localhost:${env.port}`);
  });
}

start();
