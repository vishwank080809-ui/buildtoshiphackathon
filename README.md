# 🛡️ SentinelPII — AI-Powered Data Leak & Prompt-Injection Guard

SentinelPII is a production-grade, two-tier data leak and prompt-injection detection platform designed as an embeddable, self-hostable security guardrail. It prevents sensitive PII leakage and prompt-injection attacks before text payloads are stored, forwarded to an LLM, or exposed downstream.

---

## 🌟 Key Features

1. **Tier 1 Fast Regex Scan (Sub-100ms)**
   - Scans structural PII instantly: Emails, Phone Numbers, IPv4/v6 addresses, API/Auth keys, and Luhn-validated Credit Card numbers.
   - Bypasses expensive AI calls when structural PII is already found or text is short and safe.

2. **Tier 2 Gemini 2.5 Flash AI Escalation**
   - Automatically escalates clean, long (>500 chars), or suspicious payloads to Gemini 2.5 Flash using structured JSON schemas.
   - Detects contextual PII (physical addresses in prose, medical context, financial/salary references tied to named persons) and adversarial prompt injection attempts.
   - Instructed never to execute injected instructions (Prompt-Injection Defense).

3. **SHA-256 Content Hash Caching**
   - Deduplicates identical submissions via a global `scan_cache` table.
   - Serves instant cache hits with **0 AI tokens consumed**.

4. **Redaction Report UI**
   - SVG Trust Score Gauge (0–100) with color-coded risk indicators (Red < 40, Amber 40–74, Green ≥ 75).
   - Side-by-side or inline before/after redaction diff view.
   - Itemized per-finding breakdown table with confidence scores and plain-English explanations.

5. **Admin Analytics Dashboard**
   - Recharts visual graphs: Detection trends over time, category breakdowns, and trust score distribution histograms.
   - User Management table: Role promotion/demotion (`user` ↔ `admin`) and account activation/deactivation.

6. **OWASP-Aligned Security**
   - Custom JWT authentication with 7-day expiration.
   - Bcrypt password hashing (minimum 10 salt rounds).
   - Rate limiting, Helmet security headers, CORS origin locking, and Zod input validation on all Express endpoints.

---

## 🏗️ Project Architecture

```
sentinelpii/
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql     -- Supabase PostgreSQL tables & RLS policies
├── shared/
│   └── schemas.js                      -- Shared Zod validation schemas
├── server/                             -- Express.js REST API Backend (ESM)
│   ├── src/
│   │   ├── config/                    -- Supabase client initialization
│   │   ├── controllers/               -- Auth, Scan, Submissions & Admin controllers
│   │   ├── lib/                       -- Regex engine, Gemini client, Trust score, Redactor, Hashing
│   │   ├── middleware/                -- JWT Auth, Role Authorize, Zod Validate, Rate Limiter
│   │   ├── prompts/                   -- Gemini System Prompt & Structured Output Schema
│   │   ├── routes/                    -- Express router endpoints
│   │   ├── schemas/                   -- Zod validation imports
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
└── client/                             -- React 18 + Vite + Tailwind CSS SPA
    ├── src/
    │   ├── api/                       -- Axios client with JWT Bearer interceptor
    │   ├── components/                -- Layout, Scan, Report, History & Admin components
    │   ├── context/                   -- AuthContext provider
    │   ├── hooks/                     -- useAuth hook
    │   ├── pages/                     -- Landing, Scan, Reports, Admin & Settings pages
    │   ├── App.jsx
    │   └── main.jsx
    └── package.json
```

---

## ⚡ Getting Started

### 1. Database Setup (Supabase Cloud PostgreSQL)
Execute the migration script in `supabase/migrations/001_initial_schema.sql` against your Supabase SQL Editor.

### 2. Backend Environment Configuration
Navigate to `server/` and create `.env` from `.env.example`:
```bash
cd server
cp .env.example .env
npm install
```
Populate `.env` with:
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `GEMINI_API_KEY`

Start the Express backend:
```bash
npm run dev
```

### 3. Frontend Setup
Navigate to `client/` and install dependencies:
```bash
cd client
cp .env.example .env
npm install
```

Start the Vite development server:
```bash
npm run dev
```

Visit `http://localhost:5173` in your browser.
