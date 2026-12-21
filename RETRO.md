# Retrospective

## 1. Hardest Bug
The hardest issue to diagnose was unrealistic savings output paired with duplicate entries in `topThreeCombinations` during multi-lever runs. At first I suspected the Express serializer or frontend chart math was mangling numbers because the API returned 200 OK and rendered cleanly. I checked `ReportView.tsx` first and confirmed the component was only displaying the values it received. Next I inspected the engine output and noticed two things: combinations were not deduplicated by `(baseModel, routerModel)`, and stacking cache/batch/routing assumptions against a manual `currentMonthlySpendUsd` override could yield ~96%+ drops on large token volumes. Adding a deterministic deduplication key, separating list-to-committed delta from net savings, and surfacing a zero/low-savings honesty banner fixed the presentation layer, while auditing `providerCalculators.ts` against `PRICING_SOURCES.md` addressed the underlying math sanity checks.

## 2. Reversed Decision
Early on, I tried to keep auth state strictly inside a service-local token store passed manually into every `createApiClient` call. While that looked clean in isolation, it created awkward coupling between `reportsService` and `authService` and forced extra boilerplate in pages. After aligning `auth.routes.ts` with cookie/Bearer auth, I reversed course and moved `apiClient.ts` toward cookie-aware defaults with an explicit `onAuthFailure` callback. The trade-off is that browser `HttpOnly` cookies cannot be read via `document.cookie`, which I documented so the client and server stay honest about how credentials are transmitted.

## 3. Intake Prompt Evolution
An early intake framing tried to ask the LLM for both structured workload lines and a "recommended monthly savings estimate," which broke whenever the model returned prose explanations or inconsistent units—for example, a prompt like `"40k support chats, long system prompt, nightly 200k ticket tagger"` produced mixed monthly vs. per-request token scales. I split the boundary completely: the LLM only extracts candidate workload fields with confidence/inferred flags validated by a strict schema, and deterministic TypeScript handles all cost math. On timeout or schema failure, the UI falls back to the manual form with an explicit error banner.

## 4. AI Coding Tools
I used AI coding assistants to draft boilerplate routes (`auth.routes.ts`, `report.routes.ts`), UI scaffolding (`SignupPage`, `LoginPage`, `ReportView`), and initial Markdown structure. I did not trust them with pricing verification, benchmark tiering, security boundaries, or final math sign-off. One concrete mistake I caught was an earlier batch-cache helper multiplying by `0.5 + 0.5 * cacheablePrefixShare` on top of a caller that already applied `cacheablePrefixShare`, double-damping the calculation. Catching that reinforced keeping unit tests focused on non-double-counting invariants.

## 5. Self-Ratings
- **Discipline (7/10):** Built across multiple days and kept core files structured, though late-stage scope compression left bonus/hosting polish unfinished.
- **Code quality (7/10):** Typed service wrappers and clean separation of `ReportView` exist, but cookie vs. Bearer handling still needs end-to-end consolidation.
- **Design sense (8/10):** The dark slate/emerald layout, lever bars, and honesty callouts are readable and scannable.
- **Problem-solving (8/10):** Traced duplicate combinations, CORS preflights, and override-vs-baseline distortions systematically.
- **Product thinking (7/10):** Anonymous-first calculation and post-result gating fit the funnel well, even though full shareable link/OG delivery lagged.
