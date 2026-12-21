# Architecture — Meterline LLM Cost Optimizer

## System Diagram

```text
[Browser (Vercel)]
  ├── Plain-English Intake / Manual Form
  ├── apiClient.ts (fetch, credentials: include, 401 refresh hook)
  └── ReportView.tsx (Top 3 combos, levers, honesty banners)
        │
        ├── POST /api/cost_optimizer/calculate ──► [Express API (Render)]
        ├── POST /api/auth/{signup,login}      ──►   ├── CostOptimizerEngine (deterministic)
        └── GET/POST/DELETE /api/reports       ──►   ├── requireAuth (JWT verify)
                                                     └── Intake Parser (schema-validated, capped)
                                                           │
                                                           ▼
                                               [Supabase Postgres]
                                                 users, reports, model_quality