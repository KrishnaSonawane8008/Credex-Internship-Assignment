# Model Tiers

Last updated: 2026-12-20

This document defines how the **LLM Cost Optimizer** groups all 17 supported models into quality tiers for each of the 6 task types (`chat`, `classification/extraction`, `summarisation`, `code generation`, `RAG/Q&A`, and `agentic/multi-step`). Every recommendation in the deterministic cost engine traces back to these scores and thresholds.

---

## 1. Benchmark Methodology & Sources

Because no single public leaderboard covers every frontier, mid-tier, and smallest model across all 6 task types, we anchor all ratings on **`benchlm.ai`** (checked December 19, 2026) and normalize each column to a **`0–10` scale** using max-anchoring (`(model_score / column_max) * 10`, rounded to 2 decimal places).

| Task Type | Primary Metric / Proxy | Source | Normalization Anchor (`10.0`) |
| :--- | :--- | :--- | :--- |
| **Chat** | BenchLM Overall Score | `https://benchlm.ai` | `gpt-6.3-astra` (`95.0`) |
| **Classification / Extraction** | BenchLM Weighted Instruction Following (`IF`) | `https://benchlm.ai/instruction-following` | `gpt-6.3-astra` (`89.2%`) |
| **Summarisation** | Composite: `0.5 × IF + 0.5 × KN` | Derived from `benchlm.ai` `IF` & `KN` | `Claude Fable 5.2` |
| **Code Generation** | BenchLM Code Generation (`CO`) | `https://benchlm.ai` | `gpt-6.3-astra` (`96.1`) |
| **RAG / Q&A** | BenchLM Weighted Knowledge (`KN`) | `https://benchlm.ai/knowledge` | `Claude Fable 5.2` (`92.1%`) |
| **Agentic / Multi-step** | BenchLM Agentic (`AG`) | `https://benchlm.ai` | `gpt-6.3-astra` (`94.7`) |

---

## 2. Quality Requirement → Tier Thresholds

When a user selects a quality requirement on a workload line, the cost engine filters for models whose score for that **specific task type** meets or exceeds the threshold, then picks the cheapest eligible model:

| User Quality Requirement | Tier Label | Score Threshold (`0–10`) | Rationale |
| :--- | :--- | :--- | :--- |
| **"must stay frontier"** | **Frontier** | `>= 8.50` | Matches top-performing flagship/high-end models for zero noticeable quality regression on critical tasks. |
| **"good enough is fine"** | **Mid-Tier** | `6.00 – 8.49` | Strong production quality for everyday workloads at a fraction of frontier token cost. |
| **"cheapest that works"** | **Budget / Cheapest** | `< 6.00` *(min `3.00`)* | Viable for high-volume, simple, or fault-tolerant tasks; below `3.00` is flagged as `not-capable` for complex multi-step workflows. |

---

## 3. Normalized Task Quality Matrix (`0–10`)

Scores marked with **`*`** were unranked on BenchLM at snapshot time (2026-12-19) and were interpolated using peer-ratio anchors (detailed in Section 5).

| Provider | Model | Pricing Tier | Chat (`Overall`) | Classification / Extraction (`IF`) | Summarisation (`0.5×IF + 0.5×KN`) | Code Gen (`CO`) | RAG / Q&A (`KN`) | Agentic / Multi-step (`AG`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Anthropic | `Claude Fable 5.2` | Frontier | 9.81 | 9.82 | 10.00 | 9.61 | 10.00 | 9.80 |
| Anthropic | `Claude Sonnet 5.5` | Mid-Tier | 8.14 | 7.81 | 7.39 | 8.95 | 6.85 | 8.57 |
| Anthropic | `Claude Haiku 5.5` | Cheapest | 6.66 | 6.51 | 6.03 | 6.96 | 5.46 | 7.22 |
| OpenAI | `gpt-6.3-astra` | Frontier | 10.00 | 10.00 | 9.85 | 10.00 | 9.53 | 10.00 |
| OpenAI | `gpt-6.2-sol` | Mid-Tier | 9.00 | 8.59 | 8.89 | 8.58 | 9.01 | 9.19 |
| OpenAI | `gpt-6-luna` | Cheapest | 6.45 | 6.41 | 6.68 | 6.50 | 6.83 | 6.67 |
| Google | `gemini-4-carbon` | Frontier | 9.32 | 9.29 | 9.27 | 9.55 | 9.08 | 9.37 |
| Google | `gemini-4-hydrogen` | Mid-Tier | 8.32 | 8.30 | 8.44 | 8.11 | 8.43 | 8.63 |
| Google | `gemini-3.5-flash-lite` | Cheapest | 5.06 | 5.32 | 5.46 | 4.79 | 5.49 | 4.64 |
| Mistral | `Mistral Large 4` | Frontier | 5.88 | 5.90 | 5.57 | 6.39 | 5.15 | 5.78 |
| Mistral | `Mistral Small 4` | Mid-Tier | 3.66\* | 3.53\* | 3.61\* | 3.65\* | 3.62\* | 3.59\* |
| Mistral | `Mistral 5 Nano` | Cheapest | 6.31\* | 6.22\* | 6.28\* | 6.30\* | 6.23\* | 6.20\* |
| DeepSeek | `deepseek-v4-pro` | Frontier | 6.42 | 6.31 | 6.46 | 5.99 | 6.49 | 6.33 |
| DeepSeek | `deepseek-flash` | Cheapest† | 8.28 | 8.18\* | 8.25\* | 8.94 | 8.18\* | 8.06 |
| Groq | `openai/gpt-oss-120b` | Frontier | 3.87 | 3.64 | 3.86 | 4.16 | 4.00 | 3.20 |
| Groq | `qwen/qwen3.8-27b` | Mid-Tier | 5.64 | 5.66 | 5.72 | 5.73 | 5.67 | 5.56 |
| Groq | `openai/gpt-oss-20b` | Cheapest | 3.11 | 3.03\* | 3.13\* | 3.34 | 3.17 | 2.16 |

> † DeepSeek publishes only two active API models (`deepseek-v4-pro` and `deepseek-flash`); `deepseek-flash` serves as both the cheapest and mid-tier fallback in our catalog.\
> **Typo fix note:** In an earlier working spreadsheet, `openai/gpt-oss-20b` Classification/Extraction (`IF`) displayed the raw unnormalized estimate (`27`); it is normalized here to **`3.03`** (`27 / 89.2 × 10`).

---

## 4. Capability Constraints (`not-capable` Flags)

In addition to numeric quality scores, the cost engine enforces hard capability guardrails:

* **Vision / Multimodal:** `deepseek-v4-pro` does not support vision input (flagged in DeepSeek's API docs).
* **Agentic / Multi-step floor:** `openai/gpt-oss-20b` scores **`2.16`** on Agentic / Multi-step, which falls below our `3.00` viable minimum and is marked **`not-capable`** for autonomous multi-step workflows.
* **Provider Tier vs. Quality Tier mismatch:** Notice that newer small/fast models (e.g., `deepseek-flash` at `8.06–8.94`, `gpt-6.2-sol` at `8.58–9.19`) frequently outperform older or open-weight "frontier" labels (`Mistral Large 4`, `openai/gpt-oss-120b`). The engine **always** recommends using the measured **task quality score**, never the provider's marketing tier name.

---

## 5. Where Judgment & Interpolation Were Used

1. **Missing BenchLM rows (`Mistral Small 4`, `Mistral 5 Nano`):**
   * BenchLM had no published independent text-model rows for these two models as of December 19, 2026 (`Mistral 5 Nano` launched Dec 17, 2026).
   * **Anchoring:** `Mistral Small 4` was anchored to `34.84 / 100` (`3.66` normalized), tracking just below `openai/gpt-oss-120b` (`3.87`). `Mistral 5 Nano` was anchored to `60.0 / 100` (`6.31` normalized) using Artificial Analysis Intelligence Index v5.0.2 (`35.6` vs. `Claude Haiku 5.5` at `38.0` / `6.66`) and Plotly's data-analysis benchmark (tying `gpt-6-luna` at `38/43`).
2. **Missing category-specific scores (`IF`, `KN`, `CO`, `AG`):**
   * Across the 13–14 fully ranked models, category scores scaled linearly with `Chat` (`IF ≈ 8.85 × Chat`, `KN ≈ 9.1 × Chat`, `CO ≈ 9.6 × Chat`, `AG ≈ 9.3 × Chat`).
   * We used those ratios conservatively to estimate missing cells for `Mistral Small 4`, `Mistral 5 Nano`, `deepseek-flash` (`IF`, `KN`), and `openai/gpt-oss-20b` (`IF`).
3. **Summarisation Proxy:**
   * Because no single public summarization benchmark (e.g., CNN/DM, XSum) covers all 17 modern API models, we defined Summarisation as a 50/50 composite of **Instruction Following (`IF`)** (obeying length/format constraints) and **Knowledge (`KN`)** (retaining factual accuracy).