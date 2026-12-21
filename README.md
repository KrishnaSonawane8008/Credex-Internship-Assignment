# Meterline — LLM Cost Optimizer

Meterline's LLM Cost Optimizer is a free web application for engineering leads, founders, and developers who spend money on LLM APIs and want an instant, defensible breakdown of where their bill can shrink. Users can describe a workload in plain English or enter workload lines manually, compare quality-filtered model combinations across six providers, and inspect savings from downgrading, prompt caching, 24-hour batching, smart routing, and Meterline's 20% committed-capacity discount. Saved reports are persisted via the backend API with JWT authentication and a `/r/[id]` sharing flow.

- **Live Deployment:** `https://meterline-optimizer.vercel.app` *(replace with your live Vercel URL)*
- **Demo Video:** `https://example.com/demo-video` *(replace with your recording link)*

## Screenshots

1. **Workload Intake & Plain-English Parser** — `docs/screenshots/intake.png`
2. **Results & Multi-Lever Breakdown** — `docs/screenshots/results.png`
3. **Auth & Saved Reports** — `docs/screenshots/saved-reports.png`

## Quick Start

### 1. Install dependencies

```bash
npm install
cd backend && npm install
