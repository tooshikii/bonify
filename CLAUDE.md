# Bonify — Reliability Index Explorer

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15 App Router + TypeScript |
| Package manager | pnpm |
| Styling | Tailwind CSS |
| Charts | Recharts |
| State + fetching | Server components + Suspense for static data; Zustand TBD for transaction explorer |
| Validation | Zod (schemas in `src/schemas/`) |

## Routes

```
/                          → user picker (lists user_1001–user_1010)
/users/[id]                → score dashboard (A + B + D + E)
/users/[id]/transactions   → transaction explorer (C), filters in URL searchParams
```

## API

```
BASE_URL=https://wydokyegph.execute-api.eu-central-1.amazonaws.com
```

| Endpoint | Notes |
|---|---|
| `GET /` | discovery |
| `GET /api/users/:id/reliability?from=YYYY-MM-DD` | 6-month window back from `from` |
| `GET /api/users/:id/transactions?from=&to=&page=&limit=` | unordered, offset pagination, max 500/page |
| `GET /api/users/:id/transaction-events` | SSE — deferred to last |

- Default `from`: today (`2026-05-13`)
- Data range: `2025-09-01` → `2027-06-30`

## Data Strategy

- **Reliability**: async server component, direct `fetchReliability(userId, from)` call — Next.js fetch deduplication handles sharing across A/B/D/E sections. `from` via URL `searchParams`, fallback to today.
- **Scoring window transactions**: fetch in server component, derive cashflow in-component
- **Transaction explorer**: TBD at Chunk 6 — URL `searchParams` owns page/filter state; Zustand only if needed
- **SSE**: native `EventSource`, implement last

## Schemas

All Zod schemas live in `src/schemas/`. Each file exports the schema and its inferred type:

```ts
// src/schemas/reliability.ts
export const ReliabilitySchema = z.object({ ... })
export type Reliability = z.infer<typeof ReliabilitySchema>
```

Files: `reliability.ts`, `transaction.ts`, `cashflow.ts`

## Score Breakdown — Client-Side Computation

API returns raw ratios, not points. Approximate point values:

```
income_regularity_pts       = metrics.income_regularity × 25
coverage_pts                = min(metrics.income_coverage_ratio / 2, 1) × 25
essential_consistency_pts   = metrics.essential_payments_consistency × 25
resilience_pts              = reliability_index − above three
```

## Implementation Chunks

Work through these in order. Review with user at end of each chunk before proceeding.

### Chunk 1 — Foundation ✅
- Scaffold, deps, env, schemas, `lib/api.ts`, Zustand stores, `providers.tsx`

### Chunk 2 — Home page + routing shell
- `/` user picker page
- Shared `PageShell` layout component
- `/users/[id]/layout.tsx` header

### Chunk 3 — Section A: Reliability Overview
- Score card, band, scoring window, key metrics
- Loading + error states inline

### Chunk 4 — Section B: Score Breakdown
- `ScoreBreakdownChart` — 4 signals as horizontal bar chart
- Client-side point computation via `lib/score.ts`

### Chunk 5 — Section D + E: Cashflow & Explanation
- `CashflowChart` — monthly area chart derived from scoring window txs
- `ScoreExplanation` — drivers split into positive / risk / neutral

### Chunk 6 — Section C: Transaction Explorer
- `/users/[id]/transactions` page
- Paginated fetch, page in URL `searchParams` (Zustand TBD)
- Filter: category, sign (credit/debit), merchant search

### Chunk 7 — Section H: SSE Streaming *(if time permits)*
- `useTransactionStream` hook wrapping `EventSource`
- Calls `useTransactionStore.applyEvent` on each message

Section **F** (loading / empty / error states) is implemented inline at each chunk.

## Key Decisions

- **No virtual scroll** — simple offset pagination. Premature to optimize for 10K+ at MVP.
- **TanStack Table deferred** — revisit when implementing C; may hand-roll if complexity is low.
- **Cashflow derived client-side** — no dedicated API endpoint; aggregate scoring window transactions by month in-component.
- **Score component points approximated** — API gives ratios only; resilience back-calculated as remainder.
