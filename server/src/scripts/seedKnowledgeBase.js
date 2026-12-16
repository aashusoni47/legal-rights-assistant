import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { OpenAIEmbeddings } from '@langchain/openai';
import { MongoDBAtlasVectorSearch } from '@langchain/mongodb';
import { Document } from '@langchain/core/documents';
import { connectDatabase, getVectorCollection } from '../config/db.js';
import { env, hasLiveAI } from '../config/env.js';
import { LEGAL_STATUTES } from '../data/legalKnowledge.js';

async function seed() {
  const db = await connectDatabase();
  if (!db.connected) {
    console.error('MONGO_URI is required to seed MongoDB Atlas Vector Search.');
    process.exit(1);
  }

  const provider = hasLiveAI();
  if (!provider) {
    console.error('GEMINI_API_KEY or OPENAI_API_KEY is required to generate embeddings.');
    process.exit(1);
  }

  const collection = getVectorCollection();
  const embeddings =
    provider === 'openai'
      ? new OpenAIEmbeddings({ apiKey: env.openaiApiKey })
      : new GoogleGenerativeAIEmbeddings({
          apiKey: env.geminiApiKey,
          model: 'text-embedding-004',
        });

  const docs = LEGAL_STATUTES.map(
    (s) =>
      new Document({
        pageContent: `${s.title}. ${s.plainExplanation} Recommended steps: ${s.whatToDo.join(' ')}`,
        metadata: {
          id: s.id,
          category: s.category,
          act: s.act,
          section: s.section,
          title: s.title,
          whatToDo: s.whatToDo,
          sourceUrl: s.sourceUrl,
        },
      })
  );

  await collection.deleteMany({});
  await MongoDBAtlasVectorSearch.fromDocuments(docs, embeddings, {
    collection,
    indexName: env.vectorIndex,
    textKey: 'text',
    embeddingKey: 'embedding',
  });

  console.log(`Seeded ${docs.length} legal statutes into MongoDB collection "${env.vectorCollection}".`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
