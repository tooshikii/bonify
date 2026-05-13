# Bonify — Reliability Index Explorer

## Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15 App Router + TypeScript |
| Package manager | pnpm |
| Styling | Tailwind CSS |
| Charts | Recharts |
| Server state | TanStack Query |
| Client state | Zustand |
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

- **Reliability**: TanStack Query, cached per `userId+from`
- **Scoring window transactions**: fetch ALL upfront (no pagination params), store in Zustand — used for cashflow derivation
- **Transaction explorer**: offset pagination (`page` + `limit=50`), TanStack Query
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

## Implementation Priority

1. Scaffold (Next.js, Tailwind, TanStack Query, Zustand, Zod)
2. Schemas (`src/schemas/`)
3. API client (`src/lib/api.ts`)
4. **A** — Reliability Overview (`/users/[id]`)
5. **B** — Score Breakdown chart
6. **D** — Cashflow Timeline (derived from scoring window transactions)
7. **E** — Score Explanation Panel
8. **C** — Transaction Explorer (`/users/[id]/transactions`)
9. **H** — Streaming (SSE, if time permits)

Section **F** (loading / empty / error states) is implemented inline at each step.

## Key Decisions

- **No virtual scroll** — simple offset pagination. Premature to optimize for 10K+ at MVP.
- **TanStack Table deferred** — revisit when implementing C; may hand-roll if complexity is low.
- **Cashflow derived client-side** — no dedicated API endpoint; aggregate scoring window transactions by month in Zustand.
- **Score component points approximated** — API gives ratios only; resilience back-calculated as remainder.
