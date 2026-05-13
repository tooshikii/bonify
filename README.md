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

**API Design & Evolution.** A frontend should never silently consume an API shape it didn't agree to — breaking changes should surface as errors at the boundary, not as `undefined` propagating into charts. Here, all responses pass through Zod schemas in `src/schemas/`; a renamed field surfaces immediately as a parse error, not as a broken chart.

**Data Ownership & Boundaries.** My rule: if removing logic from the frontend would change the score or business outcome, it belongs on the backend.if the API's internal weights change, our approximations silently drift with no error surfaced. Score computation, signal weights, and band thresholds belong in the API contract; the frontend should only visualise what the backend asserts.

**Data Consistency & Correctness.** Out-of-order data should be handled structurally, not as a special case — the correct order should be enforced before anything renders, not conditionally applied. In the transaction explorer, we sort client-side before every render (date descending by default), so out-of-order API responses are never visible. For the cashflow chart, we fetch the complete 6-month window before rendering rather than loading incrementally — there is no state where a partially-aggregated chart could appear.

**Scalability.** Pagination and virtualisation solve render performance, but the real bottleneck is almost always the data fetch. These are different problems. Ideally, filtering belongs server-side so only a small, relevant subset is transferred. Here, the API has no filter params, so we fetch everything and filter client-side — which works cleanly at 244 max transactions (verified against the live API), but would not scale past 10K+. At that point the fix is API changes (add filter params) or cursor-based pagination with client accumulation, not render optimisation.

**Real-Time Updates.** The core problem with live updates is not the transport layer — it is UI state survival. Re-fetching everything is always fresh but destroys user context; a risk analyst mid-investigation should not have their view reset because a transaction arrived. My preferred design: patch the transaction list in place and show a "New transactions available — refresh view" banner, giving the analyst control over when their view updates. For atomic consistency across derived views (cashflow chart, filter counts, pagination), I would use Zustand specifically for this: its synchronous `set()` updates all derived state in one operation, preventing the moment where the table and chart are temporarily inconsistent. We removed Zustand for static data in this project — but real-time patching is a different problem where it earns its cost.

**Caching & Performance.** Cache strategy should match usage pattern — an on-demand analyst tool needs fresh data per request, not aggressive caching that risks serving stale scores. Per-request caching (Next.js default) is the right call here; each page load reflects the latest API state. Within a render, Next.js deduplicates identical `fetch` calls, so `ReliabilityOverview`, `ScoreBreakdown`, and `ScoreExplanationSection` each calling `fetchReliability` independently results in one network request, not three. Client-side, `useMemo` chains (`categories → filtered → sorted → paginated`) ensure only the changed input triggers recomputation — typing in search does not re-sort, changing sort does not re-filter.

**Incident Thinking.** My first move is not to assume what is wrong — I start with whatever observability is already in place (error rates, latency percentiles, structured logs) and let the data tell me where to look. Only then do I form a hypothesis. For this app: slow UI would start with the Network tab to separate API latency from render time, then React DevTools Profiler if render is the bottleneck. For incorrect data, Zod parse errors surface at the boundary immediately. The known fragile point is `computeScoreComponents` — its approximations drift silently if the API changes internal weights, so I would check its output against `reliability_index` as a first sanity check before going deeper.

---

## AI usage disclosure

This project was built with [Claude Code](https://claude.ai/code) (Anthropic) as the primary development tool. AI use was structured and intentional:

- **Design decisions via grill sessions:** Before implementing each chunk, I ran `/grill-me` sessions where Claude interviewed me on architectural choices — data fetching strategy, component structure, state management, error/loading patterns. I made all decisions; Claude provided options and recommendations to react to.
- **Implementation via `frontend-dev` agent:** Each chunk was implemented by a specialised subagent briefed with the decisions from the grill session. All output was reviewed before committing — the agent's work was treated as a first draft, not final code.
- **Incremental commits:** Each chunk was committed separately after review, giving a clear audit trail of what was built and when.

The architecture decisions (removing Zustand, server components over client fetching, `fetchAllTransactions` trade-off) were made through the interview process, not generated. Claude accelerated the implementation of those decisions.
