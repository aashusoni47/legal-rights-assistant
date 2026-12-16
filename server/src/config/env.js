import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  jwtSecret: process.env.JWT_SECRET || 'nyayasetu_dev_secret_change_in_production_2026',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mongoUri: (process.env.MONGO_URI || '').trim(),
  mongoDbName: process.env.MONGODB_DB_NAME || 'nyayasetu',
  vectorCollection: process.env.MONGODB_VECTOR_COLLECTION || 'legal_vectors',
  vectorIndex: process.env.MONGODB_VECTOR_INDEX || 'legal_vector_index',
  aiProvider: (process.env.AI_PROVIDER || 'gemini').toLowerCase(),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  openaiApiKey: (process.env.OPENAI_API_KEY || '').trim(),
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',
};

export function hasLiveAI() {
  if (env.aiProvider === 'openai' && env.openaiApiKey) return 'openai';
  if (env.geminiApiKey) return 'gemini';
  if (env.openaiApiKey) return 'openai';
  return null;
}
