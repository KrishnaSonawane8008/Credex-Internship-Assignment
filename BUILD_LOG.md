# Build Log

## Day 1
2026-12-16
**Hours worked: ** 4
**Shipped today:** Initialized repo structure, `PRICING_SOURCES.md`, and `MODEL_TIERS.md` baselines across six providers.
**Learned: ** Normalizing task-specific quality tiers upfront prevents ad-hoc downgrade rules later.
**Stuck on:** Pinning down consistent cache/batch assumptions across providers with different TTL rules.
**Tomorrow:** Implement `providerCalculators.ts` and `CostOptimizerEngine`.

## Day 2
2026-12-17
**Hours worked: ** 5
**Shipped today:** Built `CostOptimizerEngine`, per-provider calculators, and CORS/Express server skeleton.
**Learned: ** Multiplying `cacheablePrefixShare` twice across partitioning and batching over-damps savings.
**Stuck on:** Deduplicating near-identical base/router pairs in `topThreeCombinations`.
**Tomorrow:** Wire frontend form state, `apiClient.ts`, and `ReportView.tsx`.

## Day 3
2026-12-18
**Hours worked: ** 5
**Shipped today:** Built `ReportView.tsx` with lever bars, honesty/high-savings banners, and component breakdown tables.
**Learned: ** Manual spend overrides can produce extreme percentage deltas if token units or baselines are mismatched.
**Stuck on:** Balancing realistic chat token defaults against extreme synthetic test inputs.
**Tomorrow:** Add auth routes and Supabase `users` integration.

## Day 4
2026-12-19
**Hours worked: ** 4
**Shipped today:** Implemented `auth.routes.ts` with bcrypt hashing, JWT signing, and `requireAuth` middleware against Supabase `users`.
**Learned: ** `HttpOnly` cookies are invisible to `document.cookie`, so Bearer headers and cookie auth need explicit alignment.
**Stuck on:** Wiring `tokenStore` without circular imports across services.
**Tomorrow:** Build `report.routes.ts`, `reports` table SQL, and `authService.ts` / `reportsService.ts`.

## Day 5
2026-12-20
**Hours worked: ** 4
**Shipped today:** Created `reports` table schema, `report.routes.ts`, `authService.ts`, `reportsService.ts`, and connected `SignupPage` / `LoginPage`.
**Learned: ** Keeping `report_data` as `jsonb` preserves `ReportView` fidelity without per-field migrations.
**Stuck on:** Time pressure forcing scope cuts on the public shareable URL hoster and LLM intake UI.
**Tomorrow:** Finalize CI/docs, verify deployment health, and record honest status in `README.md`.

## Day 6
2026-12-21
**Hours worked: ** 2
**Shipped today:** Updated `apiClient.ts` cookie reading, assembled root Markdown deliverables, and audited submission checklist.
**Learned: ** Explicit trade-offs and accurate scope notes beat hand-waved claims under automated and human review.
**Stuck on:** Remaining public `/r/[id]` OG-image hosting and live plain-English intake UI still need completion before final submission.
**Tomorrow:** Complete final deployment verification and submit.