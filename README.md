# NyayaSetu — AI-Powered Legal Rights, Procedures & Document Assistant

**Subject:** Backend Development using Node.js  
**Subject Code:** `RU-600-05-00086`

> An AI-powered citizen legal assistant that explains Indian legal rights, statutory procedures, and legal documents in simple language, guides users through common legal situations, and connects them to verified advocates.

---

## Live Deployment

- **Frontend (Vercel / Netlify):** `https://<your-vercel-app>.vercel.app` *(update after deploying `client/`)*
- **Backend API (Render):** `https://<your-render-app>.onrender.com` *(update after deploying `server/`)*
- **Health Check Endpoint:** `https://<your-render-app>.onrender.com/api/health`

---

## Team Members

- **Name:** `Aashutsoh Soni` — **Roll / Reg. No.:** `RU-25-10018` *(Add teammates if applicable)*

---

## Key Features

1. **Plain-Language Legal Q&A** — Explains Indian laws (IPC/BNS, Consumer Protection Act, Rent Control / Model Tenancy Act, RTI Act, IT Act, Motor Vehicles Act) in plain English, Hindi, Hinglish, or Tamil with source citations and landmark case links.
2. **Situation-Based Action Planner** — Generates interactive step-by-step checklists with where to go, documents required, timelines, and statutory references.
3. **Document Analyser** — Upload `.pdf`, `.docx`, or `.txt` contracts (`multer`, `pdf-parse`, `mammoth`) to highlight risky/one-sided clauses, compute a risk score, and detect missing essential protections.
4. **Auto-Drafting of Legal Documents** — Generates editable drafts for Legal Notices, RTI Applications, Consumer Complaint Letters, and Affidavits, with **PDF** (`pdfkit`) and **DOCX** (`docx`) export.
5. **Case Outcome Insights** — Searchable & filterable landmark Supreme Court judgments with practical takeaways for citizens.
6. **Lawyer Connect** — Search Bar Council–verified advocates by city and specialty and book consultations.
7. **Know Your Rights Cards & Quizzes** — Multilingual pocket cards (**English**, **हिन्दी**, **தமிழ்**) with interactive quizzes on arrest rights, traffic stops, workplace/intern protections, and cyber fraud.
8. **Privacy-First & Disclaimer Layer** — Browser-side **AES-256-GCM** End-to-End Encrypted Chat Vault (Web Crypto API), `helmet`, `express-rate-limit`, JWT + `bcrypt` authentication, and clear AI legal disclaimers.

---

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, `react-markdown`, `remark-gfm`, `lucide-react`, Web Crypto API
- **Backend:** Node.js, Express, MongoDB & Mongoose, LangChain.js (`@langchain/google-genai`, `@langchain/openai`, `@langchain/mongodb`), `pdf-parse`, `mammoth`, `pdfkit`, `docx`, `multer`, `helmet`, `express-rate-limit`, `jsonwebtoken`, `bcrypt`

---

## Local Setup Instructions

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/<username>/<repo-name>.git
cd legal-rights-assistant
npm install
npm run install:all
```

### 2. Environment Variables (`.env.example`)

Copy `server/.env.example` to `server/.env` (never commit `.env` to GitHub):

```env
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

JWT_SECRET=replace_with_a_strong_64_char_secret_in_production
JWT_EXPIRES_IN=7d

MONGO_URI=
MONGODB_DB_NAME=nyayasetu
MONGODB_VECTOR_COLLECTION=legal_vectors
MONGODB_VECTOR_INDEX=legal_vector_index

AI_PROVIDER=gemini
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

> **Note:** If `MONGO_URI` or AI keys are omitted during local testing, the backend runs cleanly in its built-in local fallback mode.

### 3. Run Locally

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

---

## Free Cloud Deployment Guide (Atlas + Render + Vercel)

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster on MongoDB Atlas and add a database user.
2. Under **Network Access**, allow `0.0.0.0/0` (for Render access).
3. Copy your connection string into `MONGO_URI`.
4. *(Optional)* Seed vector documents once live keys are added: `npm run seed --prefix server`.

### 2. Backend — Render (Web Service)
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `node server.js`
- **Environment Variables:**
  - `MONGO_URI` = your MongoDB Atlas URI
  - `JWT_SECRET` = strong random secret
  - `CLIENT_ORIGIN` = `https://<your-vercel-app>.vercel.app,http://localhost:5173`
  - `GEMINI_API_KEY` (or `OPENAI_API_KEY`) = optional live AI key

### 3. Frontend — Vercel / Netlify
- **Root Directory:** `client`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:**
  - `VITE_API_URL` = `https://<your-render-app>.onrender.com`

---

## Screenshots / Demo

*(Add screenshots or a demo recording link after deploying live)*

---

## Submission Checklist

- [x] `.gitignore` excludes `node_modules/`, `.env`, `build/`, and `dist/`
- [x] `README.md` includes subject name (`Backend Development using Node.js`), subject code (`RU-600-05-00086`), features, tech stack, setup, and `.env.example`
- [ ] Public GitHub repository link pushed to `main`
- [ ] Live Render backend URL and Vercel/Netlify frontend URL added above
- [ ] Screenshots / demo added to README
