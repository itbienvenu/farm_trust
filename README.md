# Farm Trust

**AI-powered financial identity for smallholder farmers — turn farm records into credit scores, loan eligibility, and insurance guidance.**

Built for Rwanda. Available in **English** and **Kinyarwanda**.

---

## The Problem

Millions of smallholder farmers produce real economic value — but banks and insurers often cannot see it.

Without formal financial history, farmers face:

- Limited access to affordable credit
- Little visibility into insurance options that match their crops and risk
- Informal record-keeping that does not translate into trust with institutions

Financial institutions, meanwhile, lack **reliable, farm-level data** to underwrite loans and crop insurance at scale.

---

## The Solution

Farm Trust creates a **digital financial profile** from everyday farm activity.

```mermaid
flowchart LR
  A[Farm records] --> B[Agri Credit Score]
  B --> C[Loan eligibility]
  B --> D[Insurance recommendations]
  A --> E[AI financial advisor]
  B --> F[PDF report for partners]
```

### How it works

1. Farmer creates a farm profile (district, size, primary crops).
2. They log crops, harvests, sales, and expenses — online or offline-friendly.
3. The platform calculates an **Agri Credit Score** (0–850) from profile completeness, record consistency, revenue trends, expense ratio, and crop diversification.
4. The app estimates **loan eligibility** and suggests **crop insurance packages**.
5. An **AI advisor** explains the score and answers farm-finance questions in plain language (EN / RW).

Loan and insurance offers in the UI are **simulated partner offers for demonstration** — not live bank/insurer integrations.

---

## Key Features

| Feature | What judges will see |
|--------|----------------------|
| **Agri Credit Score** | Rule-based score with bilingual AI explanation |
| **Digital farm records** | Crops, harvests, sales, expenses with season tracking |
| **Profit / expense tracking** | Season revenue, expenses, and profit summaries |
| **Loan eligibility** | Score-based estimate with illustrative amounts/rates |
| **Insurance recommendations** | Crop- and district-aware packages + reasons |
| **AI financial advisor** | Chat + voice input; plan-limited on Basic |
| **Financial PDF report** | Downloadable report (Farmer Pro+) |
| **Offline-friendly records** | Pending sync on client; sync-friendly backend APIs |
| **i18n** | English & Kinyarwanda throughout the UI |
| **Enterprise view** | Portfolio-style dashboard for institutions |

---

## Business Model

Farm Trust is a **two-sided agri-fintech platform**: farmers build credibility; institutions consume trustworthy agricultural data.

### Plans

| Plan | Who pays | Price (demo) | What they get |
|------|----------|--------------|---------------|
| **Basic (Free)** | Farmers (acquisition) | Free | Farm profile & records, Agri Credit Score, insurance suggestions, **3 AI advisor questions / month**, 1 farm |
| **Farmer Pro** | Farmers / co-ops | **5,000 RWF / month** (listed in API) | Unlimited advisor, **PDF financial reports**, multi-farm (up to 5), fuller profit tracking |
| **Enterprise** | Banks, insurers, cooperatives | Custom / B2B | Portfolio analytics, institution access, all Pro capabilities at scale |

> **Honest note:** Subscription upgrades in the backend are a **demo checkout** (no Mobile Money / card gateway yet). Plan gating (advisor limits, PDF access, enterprise portfolio) is implemented.

### Why it scales

```
Farmers (volume)     →  free → paid Pro conversion
Cooperatives         →  bundle Pro for members + shared records
Banks / insurers     →  Enterprise subscriptions + data partnerships
```

**Revenue streams (current + near-term):**

1. **SaaS subscriptions** — Farmer Pro (B2C / co-op) and Enterprise (B2B)
2. **Institution licensing** — portfolio analytics and farmer financial profiles for lenders/insurers
3. **Future partnership fees** — referral / lead fees when live loan & insurance partners connect (not live today)

Free Basic grows the network; Pro monetizes power users; Enterprise monetizes the institutions that need the data.

---

## Target Users & Market

| Segment | Need |
|---------|------|
| **Smallholder farmers** | Build a financial identity without paperwork |
| **Cooperatives** | Aggregate member records and improve access to finance |
| **Banks / agri-lenders** | Score and underwrite farmers with production history |
| **Crop insurers** | Match products to crop + district risk |

**Primary market:** Rwanda (districts, RWF, Kinyarwanda). Model extends to similar smallholder markets across East Africa.

---

## Impact

- **Farmers:** Credibility, clearer loan/insurance options, actionable advice to improve scores  
- **Institutions:** Structured agri data instead of guesswork  
- **System:** Lower friction between rural production and formal finance  

Farm Trust turns **what farmers already do** — plant, harvest, sell, spend — into a language banks understand.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 (App Router), React, Tailwind CSS, Zustand (persisted) |
| Backend | Next.js API routes, Prisma ORM, SQLite (local) / Postgres-ready |
| Auth | JWT (`jose`) + bcrypt password hashing |
| AI | Google Gemini (`gemini-1.5-flash`) with deterministic mock fallback |
| Reports | Client `jspdf` + server `pdf-lib` |
| Validation | Zod |
| i18n | JSON dictionaries (`en` / `rw`) |

---

## Architecture (brief)

```
┌─────────────────────────────────────────────────────────┐
│  Mobile-first UI (tabs: Home · Farm · Credit · Advisor) │
│  Zustand + localStorage  ·  Offline pending ops         │
└───────────────────────────┬─────────────────────────────┘
                            │  /api/*  (Bearer JWT)
┌───────────────────────────▼─────────────────────────────┐
│  Next.js API  ·  Auth · Farms · Records · Credit · Sync │
│  Score engine (shared lib)  ·  Gemini / mocks           │
└───────────────────────────┬─────────────────────────────┘
                            │
                     Prisma → SQLite / Postgres
```

The **frontend works standalone** with local seed data for demos. The **backend** persists users, farms, records, scores, chat, and subscriptions — see [BACKEND.md](./BACKEND.md).

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
npm install
cp .env.local.example .env
npm run db:setup    # Prisma migrate + seed
npm run dev         # http://localhost:3000
```

### Environment

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Default `file:./dev.db` (SQLite) |
| `JWT_SECRET` | Auth signing key (change in production) |
| `GEMINI_API_KEY` | Optional — without it, AI endpoints use built-in mocks |

Open the app → onboarding creates a farm profile → explore Home, Farm, Credit Score, and Advisor.

---

## Demo / Seed Accounts

Backend seed users (after `npm run db:setup`):

| Email | Password | Role / plan |
|-------|----------|-------------|
| `farmer@farmtrust.rw` | `Password123!` | Basic farmer + sample farm |
| `pro@farmtrust.rw` | `Password123!` | Farmer Pro + sample farm |
| `bank@farmtrust.rw` | `Password123!` | Enterprise / bank |

Health check: `GET /api/health`

---

## API Overview

Full endpoint reference: **[BACKEND.md](./BACKEND.md)**

Highlights:

- `POST /api/auth/register` · `POST /api/auth/login`
- Farm & record CRUD (`/api/farms`, `/api/crops`, `/api/harvests`, `/api/sales`, `/api/expenses`)
- `GET /api/credit/score` · `POST /api/credit/explanation`
- `GET /api/loans/eligibility` · `GET /api/insurance/recommendations`
- `POST /api/advisor/chat` (plan-gated)
- `GET /api/reports/financial` → PDF (Pro+)
- `POST /api/sync/push` · `GET /api/sync/pull` (offline-friendly)
- `GET /api/enterprise/portfolio`

---

## Roadmap / Future Work

- Live payment checkout (Mobile Money / cards) for Farmer Pro
- Real lender & insurer partner integrations (replace simulated offers)
- Push weather / risk alerts (mentioned in Pro messaging; not fully shipped)
- Deeper frontend ↔ backend sync (wire local Zustand store to API by default)
- Production Postgres + stronger ops (rate limits, audit logs)

---

## Project Structure

```
app/           # Next.js pages + API routes
components/    # UI (score gauge, loan/insurance cards, etc.)
lib/           # Credit score, loans, insurance, auth, services
prisma/        # Schema, migrations, seed
store/         # Zustand farm store (client)
i18n/          # en.json · rw.json
BACKEND.md     # API deep dive
```

---

## License

Private / hackathon project — rights reserved by the Farm Trust team.
