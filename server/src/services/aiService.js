import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';
import { ChatOpenAI, OpenAIEmbeddings } from '@langchain/openai';
import { MongoDBAtlasVectorSearch } from '@langchain/mongodb';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import { env, hasLiveAI } from '../config/env.js';
import { getVectorCollection } from '../config/db.js';
import { LEGAL_STATUTES, ACTION_PLANS_LIBRARY } from '../data/legalKnowledge.js';
import { LANDMARK_CASES } from '../data/landmarkCases.js';

export const AI_DISCLAIMER =
  'Disclaimer: NyayaSetu provides general legal information and educational guidance in plain language. This is not formal legal advice and does not create an attorney-client relationship. Consult a Bar Council–registered advocate for specific court filings or urgent matters.';

function scoreTextMatch(query, text, keywords = []) {
  const q = query.toLowerCase();
  const tokens = q.split(/\W+/).filter((t) => t.length > 2);
  let score = 0;
  for (const kw of keywords) {
    if (q.includes(kw.toLowerCase())) score += 4;
  }
  const haystack = text.toLowerCase();
  for (const token of tokens) {
    if (haystack.includes(token)) score += 1;
  }
  return score;
}

export async function retrieveRelevantLaw(query, limit = 3) {
  const vectorCol = getVectorCollection();
  const provider = hasLiveAI();

  // Try MongoDB Atlas Vector Search when both MongoDB & an embedding key are configured
  if (vectorCol && provider) {
    try {
      const embeddings =
        provider === 'openai'
          ? new OpenAIEmbeddings({ apiKey: env.openaiApiKey })
          : new GoogleGenerativeAIEmbeddings({
              apiKey: env.geminiApiKey,
              model: 'text-embedding-004',
            });

      const vectorStore = new MongoDBAtlasVectorSearch(embeddings, {
        collection: vectorCol,
        indexName: env.vectorIndex,
        textKey: 'text',
        embeddingKey: 'embedding',
      });

      const docs = await vectorStore.similaritySearch(query, limit);
      if (docs.length > 0) {
        return docs.map((d) => ({
          act: d.metadata?.act || 'Indian Statute',
          section: d.metadata?.section || 'Relevant Provision',
          title: d.metadata?.title || 'Legal Reference',
          plainExplanation: d.pageContent,
          whatToDo: d.metadata?.whatToDo || [],
          sourceUrl: d.metadata?.sourceUrl || 'https://www.indiacode.nic.in',
        }));
      }
    } catch (err) {
      console.warn('[VectorSearch] Falling back to local statute index:', err.message);
    }
  }

  // Deterministic local statute retrieval
  const ranked = LEGAL_STATUTES.map((item) => ({
    item,
    score: scoreTextMatch(
      query,
      `${item.category} ${item.act} ${item.section} ${item.title} ${item.plainExplanation}`,
      item.keywords
    ),
  }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return ranked.map((r) => r.item);
}

export function getChatModel() {
  const provider = hasLiveAI();
  if (!provider) return null;
  if (provider === 'openai') {
    return new ChatOpenAI({
      apiKey: env.openaiApiKey,
      model: env.openaiModel,
      temperature: 0.2,
    });
  }
  return new ChatGoogleGenerativeAI({
    apiKey: env.geminiApiKey,
    model: env.geminiModel,
    temperature: 0.2,
  });
}

export async function answerLegalQuestion({ question, language = 'English', persona = 'citizen' }) {
  const retrieved = await retrieveRelevantLaw(question, 3);
  const citations = retrieved.map((s) => ({
    act: s.act,
    section: s.section,
    title: s.title,
    sourceUrl: s.sourceUrl,
  }));

  const relatedCases = LANDMARK_CASES.map((c) => ({
    c,
    score: scoreTextMatch(question, `${c.caseName} ${c.summary} ${c.category}`, c.keywords),
  }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((r) => ({
      caseName: r.c.caseName,
      year: r.c.year,
      citation: r.c.citation,
      citizenTakeaway: r.c.citizenTakeaway,
    }));

  const model = getChatModel();
  if (model) {
    try {
      const contextText = retrieved
        .map(
          (s, i) =>
            `[${i + 1}] ${s.act} — ${s.section} (${s.title}): ${s.plainExplanation} Steps: ${(s.whatToDo || []).join('; ')}`
        )
        .join('\n');

      const systemPrompt = `You are NyayaSetu, a helpful Indian legal rights assistant for ordinary citizens, students, small businesses, and law interns.
Explain legal rights, IPC/BNS mappings, Consumer Act, Rent Act, RTI, and procedures in clear, jargon-free ${language}.
Tailor tone appropriately for a ${persona}.
Ground your answer in the retrieved legal references below, cite exact sections, give practical next steps, and keep formatting clean Markdown.
Retrieved Context:
${contextText}`;

      const response = await model.invoke([
        new SystemMessage(systemPrompt),
        new HumanMessage(question),
      ]);

      return {
        answer: typeof response.content === 'string' ? response.content : JSON.stringify(response.content),
        citations,
        relatedCases,
        disclaimer: AI_DISCLAIMER,
        mode: hasLiveAI(),
      };
    } catch (err) {
      console.warn('[AI] Live LLM call failed, using structured legal fallback:', err.message);
    }
  }

  // Rich local legal engine fallback when API keys are absent
  const primary = retrieved[0] || LEGAL_STATUTES[0];
  const secondary = retrieved[1];

  const stepsMarkdown = (primary.whatToDo || [])
    .map((step, idx) => `${idx + 1}. ${step}`)
    .join('\n');

  const relatedMarkdown = secondary
    ? `\n### Also Relevant\n- **${secondary.act} (${secondary.section})**: ${secondary.plainExplanation}`
    : '';

  const answer = `### Plain-Language Legal Explanation
${primary.plainExplanation}

### Applicable Law & Sections
- **${primary.act}** — **${primary.section}** (*${primary.title}*)

### Recommended Next Steps
${stepsMarkdown}
${relatedMarkdown}

> *Tip: Use the **Situation Action Planner** for a full checklist or **Auto-Drafting** to prepare a formal notice/complaint.*`;

  return {
    answer,
    citations,
    relatedCases,
    disclaimer: AI_DISCLAIMER,
    mode: 'curated-legal-engine',
  };
}

export async function generateSituationPlan({ situation, city = 'India' }) {
  const model = getChatModel();
  const rankedPlans = ACTION_PLANS_LIBRARY.map((plan) => ({
    plan,
    score: scoreTextMatch(situation, `${plan.title} ${plan.summary}`, plan.matchKeywords),
  })).sort((a, b) => b.score - a.score);

  const bestPlan = rankedPlans[0].score > 0 ? rankedPlans[0].plan : null;

  if (model) {
    try {
      const prompt = `A citizen in ${city} describes this situation: "${situation}".
Respond ONLY with valid JSON matching this schema:
{
  "title": "string",
  "urgency": "string",
  "summary": "string",
  "steps": [
    {
      "stepNumber": 1,
      "title": "string",
      "whereToGo": "string",
      "details": "string",
      "documentsNeeded": ["string"],
      "timeline": "string"
    }
  ],
  "legalRefs": ["string"]
}`;
      const res = await model.invoke([
        new SystemMessage('You are an Indian legal procedure planner. Output strict JSON only, no markdown fences.'),
        new HumanMessage(prompt),
      ]);
      const raw = String(res.content).replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(raw);
      return { ...parsed, city, disclaimer: AI_DISCLAIMER, mode: hasLiveAI() };
    } catch (err) {
      console.warn('[Planner] Live AI planner failed, using library fallback:', err.message);
    }
  }

  if (bestPlan) {
    return {
      ...bestPlan,
      city,
      disclaimer: AI_DISCLAIMER,
      mode: 'curated-legal-engine',
    };
  }

  // Generic structured legal action plan if no specific category matched strongly
  return {
    id: 'general-citizen-plan',
    title: 'General Legal Grievance Action Plan',
    urgency: 'STANDARD — Document everything in writing first',
    summary: `Structured checklist tailored for your situation in ${city}.`,
    city,
    steps: [
      {
        stepNumber: 1,
        title: 'Preserve All Written & Digital Evidence',
        whereToGo: 'Personal digital backup (PDF/Cloud)',
        details: 'Collect agreements, payment proofs, timestamps, screenshots, and emails in chronological order.',
        documentsNeeded: ['Contracts/Invoices', 'Payment receipts', 'Message screenshots'],
        timeline: 'Day 1',
      },
      {
        stepNumber: 2,
        title: 'Send a Formal Written Representation / Legal Notice',
        whereToGo: 'India Post (Registered Post AD) + Official Email',
        details: 'Clearly state the issue, attach proof copies, and give 15 days for resolution.',
        documentsNeeded: ['Notice draft (use Auto-Drafting tab)', 'ID proof'],
        timeline: 'Day 2–5',
      },
      {
        stepNumber: 3,
        title: 'Approach the Appropriate Statutory Authority / Forum',
        whereToGo: `Relevant Commission, Ombudsman, Police Station, or Legal Services Authority (DLSA) in ${city}`,
        details: 'Free legal aid is available at District Legal Services Authority (NALSA 15100) for eligible citizens.',
        documentsNeeded: ['Notice copy + Postal tracking', 'Written petition'],
        timeline: 'After 15-day notice period',
      },
    ],
    legalRefs: ['Constitution of India Article 39A (Free Legal Aid)', 'NALSA Helpline: 15100'],
    disclaimer: AI_DISCLAIMER,
    mode: 'curated-legal-engine',
  };
}
