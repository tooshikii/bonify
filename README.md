# Reliability Index Explorer

A frontend tool for risk analysts to inspect, visualise, and understand the Reliability Index (0–100) computed from bank transaction data.

---

## Setup

**Prerequisites:** Node.js 18+, pnpm

```bash 
pnpm install
```

Create `.env.local` in the project root:

```
NEXT_PUBLIC_API_BASE_URL=https://wydokyegph.execute-api.eu-central-1.amazonaws.com
```

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Architecture

### Stack

| Concern | Choice | Why |
|---|---|---|
| Framework | Next.js 15 App Router | Server components + Suspense as first-class primitives |
| Styling | Tailwind CSS | Utility-first, no runtime CSS |
| Charts | Recharts | Composable, React-native, good TypeScript support |
| Validation | Zod | Runtime schema validation at API boundaries |
| State | `useState` (transaction explorer only) | All other data is static per render — no global store needed |

### Data fetching strategy

The app distinguishes between two data patterns:

**Static per render (sections A, B, D, E):** `fetchReliability` and `fetchAllTransactions` are called directly inside async server components. Next.js deduplicates identical `fetch` calls within a single render pass — four sections can each call `fetchReliability` independently without causing four network requests. Loading states are handled by `<Suspense>` boundaries; errors are caught inline with a `router.refresh()` reload button.

**Interactive (section C — Transaction Explorer):** A client component fetches all transactions once on mount, then filters, sorts, and paginates entirely in the browser. This avoids the broken-pagination problem that would arise from applying client-side filters to server-paginated results.

### Data flow

```mermaid
graph TD
    API["API\n(AWS Lambda)"]

    subgraph "Server Components"
        RO["ReliabilityOverview\nfetchReliability()"]
        SB["ScoreBreakdown\nfetchReliability()"]
        CF["CashflowSection\nfetchAllTransactions()"]
        SE["ScoreExplanationSection\nfetchReliability()"]
    end

    subgraph "Client Components"
        Chart1["ScoreBreakdownChart"]
        Chart2["CashflowChart"]
        Expl["ScoreExplanation"]
        TE["TransactionExplorer\nfetchAllTransactions() on mount"]
    end

    API -->|"deduplicated fetch"| RO
    API -->|"deduplicated fetch"| SB
    API -->|"deduplicated fetch"| SE
    API --> CF
    API --> TE

    RO --> Chart1
    SB --> Chart1
    CF --> Chart2
    SE --> Expl
```

---

## Key trade-offs

**Server components over a global store.** The original plan used Zustand to share reliability data across sections. We removed it: Next.js fetch deduplication makes a shared store unnecessary for static data, server components give loading/error states for free via Suspense, and there is less client JavaScript to ship. The only place state is needed — the transaction explorer — uses local `useState`.

**`fetchAllTransactions` as a single unbounded call.** The transaction explorer fetches the full date range in one request and filters client-side. This works cleanly at current data volumes (max ~250 transactions per user). At 10K+ records the initial fetch would become the bottleneck; the fix requires server-side filtering support in the API (currently absent) or incremental fetching with client accumulation.

**Score component points are approximated.** The API returns raw ratios, not point values. We approximate three signals client-side (`income_regularity × 25`, etc.) and back-calculate `resilience` as the remainder. This residual can go negative when our approximations overestimate the three signals — it reflects approximation error, not a bad score. If the API exposed point breakdowns directly, this derivation would not be needed.

---

## Discussion topics

**API Design & Evolution.** All API responses are validated through Zod schemas at the boundary (`src/schemas/`). A breaking change — a renamed field, a new required property — surfaces immediately as a parse error in `fetchReliability` or `fetchAllTransactions`, not as a silent `undefined` propagating into charts. Adding a new scoring signal would mean adding a field to `ScoringMetricsSchema` and a new entry in `ScoreBreakdownChart` — two isolated changes. The `resilience` back-calculation in `lib/score.ts` is a concrete example of API/frontend tension: we approximate it because the API doesn't expose point breakdowns. If it did, that fragile derivation disappears entirely.

**Data Ownership & Boundaries.** `buildCashflow` in `lib/cashflow.ts` is legitimately frontend work — it is a view transformation (group transactions by month for a chart), not business logic. `computeScoreComponents` in `lib/score.ts` is frontend only because the API gives us no choice; if the API's internal weights change, our approximations silently drift without any error. Signal weights, band thresholds, and score computation belong in the API contract — the frontend should only visualise what the backend asserts.

**Data Consistency & Correctness.** The API returns transactions in arbitrary order. Rather than treating this as a special case, we sort client-side before every render (`TransactionExplorer` defaults to date descending) — out-of-order records are never visible to the user. Partial data is not a risk here because `CashflowSection` fetches the complete 6-month window before rendering; there is no incremental load that could show a partially-aggregated chart. We also verified against the live API that `user_1005` returns 0 transactions — the empty state handles this explicitly rather than rendering an empty chart.

**Scalability.** We verified against the live API: the maximum transaction count across all 10 test users is 244, returned in a single response (`has_more: false`). Pagination at 50 rows/page means the browser never mounts more than 50 rows — render performance is not the constraint. The real bottleneck at scale is `fetchAllTransactions`: at 10K+ records, fetching and filtering in the browser is not viable. The path forward is server-side filtering (requires API changes — currently no filter params exist) or cursor-based pagination with client accumulation, with `react-window` for render virtualisation if row counts grow into the thousands.

**Real-Time Updates.** The core problem is not the transport layer — it is UI state survival. A risk analyst on page 3 of a filtered transaction list should not have their view reset because a new transaction arrived. The design I would use: an `EventSource` hook patches the transaction list in place (`ADDED / UPDATED / DELETED`), and a "New transactions available — refresh view" banner gives the analyst control over when their view updates. For atomic consistency across derived views (cashflow chart, filter counts, pagination totals), I would reintroduce Zustand here specifically: its synchronous `set()` updates the transaction list and all derived slices in one operation, preventing the moment where the table and chart are temporarily inconsistent. We removed Zustand for static data — but real-time patching is a different problem where it earns its cost.

**Caching & Performance.** Three server components — `ReliabilityOverview`, `ScoreBreakdown`, and `ScoreExplanationSection` — each call `fetchReliability` independently. Next.js deduplicates identical `fetch` calls within a single render pass, so this results in one network request, not three. For an analyst tool used on-demand rather than at high frequency, per-request caching is the right default — each page load gets fresh data with no staleness risk. Client-side, `useMemo` chains (`categories → filtered → sorted → paginated`) mean the transaction explorer only recomputes what changed: typing in the search box does not re-sort; changing the sort does not re-filter.

**Incident Thinking.** My first move is not to assume what is wrong — I start with whatever observability is already in place: error rates, latency percentiles, structured logs at the API call sites. From there I narrow: is it slow or incorrect? For slowness, the Network tab separates API latency from render time; React DevTools Profiler finds expensive re-renders if render is the bottleneck. For incorrect data, I check whether the issue is at the API boundary (Zod parse errors surface immediately) or in derived computation — in this app, `computeScoreComponents` has a known approximation that can drift if the API changes its internal weighting, so I would check its output against `reliability_index` as a first sanity check.

---

## AI usage disclosure

This project was built with [Claude Code](https://claude.ai/code) (Anthropic) as the primary development tool. AI use was structured and intentional:

- **Design decisions via grill sessions:** Before implementing each chunk, I ran `/grill-me` sessions where Claude interviewed me on architectural choices — data fetching strategy, component structure, state management, error/loading patterns. I made all decisions; Claude provided options and recommendations to react to.
- **Implementation via `frontend-dev` agent:** Each chunk was implemented by a specialised subagent briefed with the decisions from the grill session. All output was reviewed before committing — the agent's work was treated as a first draft, not final code.
- **Incremental commits:** Each chunk was committed separately after review, giving a clear audit trail of what was built and when.

The architecture decisions (removing Zustand, server components over client fetching, `fetchAllTransactions` trade-off) were made through the interview process, not generated. Claude accelerated the implementation of those decisions.
