# Farm Trust Backend

Next.js App Router API + Prisma (SQLite locally). Reuses existing domain logic for credit score, loans, and insurance.

## Setup

```bash
npm install
cp .env.local.example .env   # or edit .env
npm run db:setup             # migrate + seed
npm run dev                  # http://localhost:3000
```

Health check: `GET /api/health`

## Seed accounts

| Email | Password | Plan / role |
|-------|----------|-------------|
| `farmer@farmtrust.rw` | `Password123!` | Basic farmer + sample farm |
| `pro@farmtrust.rw` | `Password123!` | Farmer Pro + sample farm |
| `bank@farmtrust.rw` | `Password123!` | Enterprise / bank |

## Auth

Send `Authorization: Bearer <token>` from `POST /api/auth/login` or `/api/auth/register`.

## Main endpoints

| Method | Path | Notes |
|--------|------|--------|
| POST | `/api/auth/register` | Create user |
| POST | `/api/auth/login` | Get JWT |
| GET/PATCH | `/api/auth/me` | Current user |
| GET/POST | `/api/farms` | List / create farm (`seedSampleData` default true) |
| GET/PATCH/DELETE | `/api/farms/:id` | `?include=records` for full bundle |
| GET/POST | `/api/crops?farmId=` | Idempotent if body includes client `id` |
| GET/POST | `/api/harvests?farmId=` | Same pattern |
| GET/POST | `/api/sales?farmId=` | Same |
| GET/POST | `/api/expenses?farmId=` | Same |
| GET | `/api/finance/summary?farmId=` | Profit / expense aggregates |
| GET | `/api/credit/score?farmId=` | Rule-based Agri Credit Score |
| POST | `/api/credit/explanation?farmId=` | Score + AI/mock bilingual explanation |
| GET | `/api/loans/eligibility?farmId=` | Loan offer from score |
| GET | `/api/insurance/recommendations?farmId=` | Packages + reasons (`?ai=0` skips LLM) |
| GET/POST | `/api/advisor/chat` | Plan-gated AI advisor |
| GET | `/api/reports/financial?farmId=&lang=en\|rw` | PDF (Pro+) |
| GET/POST | `/api/subscriptions` | List plans / demo upgrade |
| POST | `/api/sync/push` | Offline batch upsert |
| GET | `/api/sync/pull?farmId=&since=` | Incremental pull |
| GET | `/api/enterprise/portfolio` | Institution portfolio |

Legacy Gemini routes under `/api/gemini/*` remain for the current client.

## Offline sync

- Clients may send a stable `id` (client id) on create; server upserts on `(farmId, clientId)`.
- `POST /api/sync/push` accepts batched create/update/delete with last-write-wins via `updatedAt`.
- `GET /api/sync/pull?since=` returns records with `updatedAt > since` (includes soft-deletes).

## Production notes

- Set a strong `JWT_SECRET` and switch `DATABASE_URL` to PostgreSQL (`provider = "postgresql"` in `prisma/schema.prisma`).
- Subscription `POST` is a **demo checkout** (no payment provider).
- Gemini calls fall back to deterministic mock copy when `GEMINI_API_KEY` is unset.
- PDF reports use `pdf-lib` (Pro / Enterprise gated).
