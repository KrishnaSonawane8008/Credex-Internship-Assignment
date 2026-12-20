# Pricing

## Anthropic
checked 2026-12-18
### Claude Fable 5.2
- Pricing info source: https://platform.claude.com/docs/en/models/fable-5-2/overview (checked 2026-12-18)
- Tier: Frontier
- Standard pricing: input $8 / output $40 per 1M tokens
- Prompt caching: 5m write $10 / 1h write $16 / read $0.20 per 1M tokens
- Batch API (up to 24h): input $4 / output $20 per 1M tokens
- Batch API caching(derived/assumed stacking): 5m write $5 / 1h write $8 / read $0.10 per 1M tokens
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the write rate; uncached suffix tokens stay at $8/MTok input and outputs stay at $40/MTok.

### Claude Sonnet 5.5
- Pricing info source: https://platform.claude.com/docs/en/models/sonnet-5-5/overview (checked 2026-12-18)
- Tier: Mid-Tier
- Standard pricing: input $2 / output $10 per 1M tokens
- Prompt caching: 5m write $2.50 / 1h write $4 / read $0.10 per 1M tokens
- Batch API (up to 24h): input $1 / output $5 per 1M tokens
- Batch API caching(derived/assumed stacking): 5m write $1.25 / 1h write $2 / read $0.05 per 1M tokens
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the write rate; uncached suffix tokens stay at $2/MTok input and outputs stay at $10/MTok.

### Claude Haiku 5.5
- Pricing info source: https://platform.claude.com/docs/en/models/haiku-5-5/overview (checked 2026-12-18)
- Tier: Cheapest
- Token Pricing:
    - input tokens pricing: 
        - $0.10 / MTok for prompts up to 100,000 token
        - $0.50 / MTok for prompts over 100,000 tokens
    - output tokens pricing: 
        - $0.50 / MTok for prompts up to 100,000 tokens
        - $2.50 / MTok for prompts over 100,000 tokens
- Prompt caching: 
    - 5m cache write: 
        - $0.125 / MTok for prompts up to 100,000 tokens
        - $0.625 / MTok for prompts over 100,000 tokens
    - 1hr cache write:
        - $0.20 / MTok for prompts up to 100,000 tokens
        - $1 / MTok for prompts over 100,000 tokens
    - Cache read:
        - $0.01 / MTok for prompts up to 100,000 tokens
        - $0.05 / MTok for prompts over 100,000 tokens
- Batch API (up to 24h):
    - input tokens pricing: 
        - $0.05 / MTok for prompts up to 100,000 token
        - $0.25 / MTok for prompts over 100,000 tokens
    - output tokens pricing: 
        - $0.25 / MTok for prompts up to 100,000 tokens
        - $1.25 / MTok for prompts over 100,000 tokens
    - 5m cache write: 
        - $0.0625 / MTok for prompts up to 100,000 tokens
        - $0.3125 / MTok for prompts over 100,000 tokens
    - 1hr cache write:
        - $0.10 / MTok for prompts up to 100,000 tokens
        - $0.50 / MTok for prompts over 100,000 tokens
    - Cache read:
        - $0.005 / MTok for prompts up to 100,000 tokens
        - $0.025 / MTok for prompts over 100,000 tokens
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the write rate; uncached suffix tokens stay at same prices as for regular prompts.
---

## OpenAI
checked 2026-12-18
### gpt-6.3-astra
- Pricing info source: https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true&latest-pricing=standard (checked 2026-12-18)
- Tier: Frontier
- Standard pricing: 
    - Short: input $8 / output $40 per 1M tokens
    - Long: input $16 / output $60 per 1M tokens
- Prompt caching: 
    - Short: 30m write $10 / 12h write $20 / read $0.40 per 1M tokens
    - Long: 30m write $20 / 12h write $40 / read $0.80 per 1M tokens
- Batch API (up to 24h): 
    - Short: input $4 / output $20 per 1M tokens
    - Long: input $8 / output $30 per 1M tokens
- Batch API caching: 
    - Short: 30m write $5 / 12h write $10 / read $0.20 per 1M tokens
    - Long: 30m write $10 / 12h write $20 / read $0.40 per 1M tokens
- Notes:
    - Short rates apply for requests up to 272,000 input tokens, Long rates apply for requests above 272,000 input tokens.
    - Cache hits refresh TTL; misses/expired prefixes pay the write rate; uncached suffix tokens stay at same prices as for regular prompts.

### gpt-6.2-sol
- Pricing info source: https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true&latest-pricing=standard (checked 2026-12-18)
- Tier: Mid-Tier
- Standard pricing:
    - Short: input $2 / output $10 per 1M tokens
    - Long: input $4 / output $15 per 1M tokens
- Prompt caching:
    - Short: 30m write $2.50 / 12h write $5 / read $0.10 per 1M tokens
    - Long: 30m write $5 / 12h write $10 / read $0.20 per 1M tokens
- Batch API (up to 24h):
    - Short: input $1 / output $5 per 1M tokens
    - Long: input $2 / output $7.50 per 1M tokens
- Batch API caching:
    - Short: 30m write $1.25 / 12h write $2.50 / read $0.05 per 1M tokens
    - Long: 30m write $2.50 / 12h write $5 / read $0.10 per 1M tokens
- Notes:
    - Short rates apply for requests up to 272,000 input tokens, Long rates apply for requests above 272,000 input tokens.
    - Cache hits refresh TTL; misses/expired prefixes pay the write rate; uncached suffix tokens stay at same prices as for regular prompts.

### gpt-6-luna
- Pricing info source: https://developers.openai.com/api/docs/pricing?latest-pricing-expanded=true&latest-pricing=standard (checked 2026-12-18)
- Tier: Cheapest
- Standard pricing:
    - Short: input $0.10 / output $0.50 per 1M tokens
    - Long: input $0.20 / output $0.75 per 1M tokens
- Prompt caching:
    - Short: 30m write $0.125 / 12h write $0.25 / read $0.01 per 1M tokens
    - Long: 30m write $0.25 / 12h write $0.50 / read $0.02 per 1M tokens
- Batch API (up to 24h):
    - Short: input $0.05 / output $0.25 per 1M tokens
    - Long: input $0.10 / output $0.375 per 1M tokens
- Batch API caching:
    - Short: 30m write $0.0625 / 12h write $0.125 / read $0.005 per 1M tokens
    - Long: 30m write $0.125 / 12h write $0.25 / read $0.01 per 1M tokens
- Notes:
    - Short rates apply for requests up to 272,000 input tokens, Long rates apply for requests above 272,000 input tokens.
    - Cache hits refresh TTL; misses/expired prefixes pay the write rate; uncached suffix tokens stay at same prices as for regular prompts.
---

## Google (Gemini)
checked 2026-12-18
### gemini-4-carbon
- Pricing info source: https://aistudio.google.com/docs/pricing (checked 2026-12-18)
- Tier: Frontier
- Standard pricing: input $4 / output $20 per 1M tokens
- Prompt caching: read $0.15 per 1M tokens(no storage fee and no cache-write surcharge; cache misses just fall back to standard input billing)
- Batch API (up to 24h): input $1.50 / output $7.50 per 1M tokens
- Batch API caching: read $0.075 per 1M tokens(no storage fee and no cache-write surcharge; cache misses just fall back to Batch API input billing)

### gemini-4-hydrogen
- Pricing info source: https://aistudio.google.com/docs/pricing (checked 2026-12-18)
- Tier: Mid-Tier
- Standard pricing: input $1.50 / output $7.50 per 1M tokens
- Prompt caching: read $0.075 per 1M tokens(no storage fee and no cache-write surcharge; cache misses just fall back to standard input billing)
- Batch API (up to 24h): input $0.75 / output $3.75 per 1M tokens
- Batch API caching: read $0.0375 per 1M tokens(no storage fee and no cache-write surcharge; cache misses just fall back to Batch API input billing)

### gemini-3.5-flash-lite
- Pricing info source: https://aistudio.google.com/docs/pricing (checked 2026-12-18)
- Tier: Cheapest
- Standard pricing: input $0.30 / output $2.50 per 1M tokens
- Prompt caching: 1hr write $1 / read $0.03 per 1M tokens
- Batch API (up to 24h): input $0.15 / output $1.25 per 1M tokens
- Batch API caching: 1hr write $1 / read $0.015 per 1M tokens
---

## Mistral
checked 2026-12-18
### Mistral Large 4
- Pricing info source: https://docs.mistral.ai/inference/pricing (checked 2026-12-18)
- Tier: Frontier
- Standard pricing: input $0.7 / output $2.1 per 1M tokens
- Prompt caching: read $0.07 per 1M tokens(no cache write fee, cache stays in memory based on Mistral's own convenience instead for a fixed period)
- Batch API (up to 24h): input $0.35 / output $1.05 per 1M tokens
- Batch API caching: read $0.035 per 1M tokens(no cache write fee, cache stays in memory based on Mistral's own convenience instead for a fixed period)
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the standard input rate; uncached suffix tokens stay at $0.7/MTok input and outputs stay at $2.1/MTok.

### Mistral Small 4
- Pricing info source: https://docs.mistral.ai/inference/pricing (checked 2026-12-18)
- Tier: Mid-Tier
- Standard pricing: input $0.15 / output $0.6 per 1M tokens
- Prompt caching: not supported
- Batch API (up to 24h): input $0.075 / output $0.3 per 1M tokens
- Batch API caching: not supported

### Mistral 5 Nano
- Pricing info source: https://docs.mistral.ai/inference/pricing (checked 2026-12-18)
- Tier: Cheapest
- Standard pricing: input $0.105 / output $0.3 per 1M tokens
- Prompt caching: read $0.0125 per 1M tokens(no cache write fee, cache stays in memory based on Mistral's own convenience instead for a fixed period)
- Batch API (up to 24h): input $0.0525 / output $0.15 per 1M tokens
- Batch API caching: read $0.00625 per 1M tokens(no cache write fee, cache stays in memory based on Mistral's own convenience instead for a fixed period)
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the standard input rate; uncached suffix tokens stay at $0.105/MTok input and outputs stay at $0.3/MTok.
---

## DeepSeek
checked 2026-12-18
### deepseek-v4-pro
- Pricing info source: https://api-docs.deepseek.com/quick_start/pricing/ (checked 2026-12-18)
- Tier: Frontier
- Standard pricing: 
    - off-peak hours: input $0.66 / output $1.98 per 1M tokens
    - peak hours: input $1.32 / output $3.96 per 1M tokens
- Prompt caching(implicit caching): 
    - off-peak hours: cache read $0.022 per 1M tokens
    - peak hours: cache read $0.044 per 1M tokens
- Batch API (up to 24h): not listed, assume standard pricing rates for each request in the batch
- Batch API caching: not listed, assume standard caching rates for each request in the batch

### deepseek-flash
- Pricing info source: https://api-docs.deepseek.com/quick_start/pricing/ (checked 2026-12-18)
- Tier: Mid-Tier, Cheapest
- Standard pricing: 
    - off-peak hours: input $0.15 / output $0.6 per 1M tokens
    - peak hours: input $0.3 / output $1.2 per 1M tokens
- Prompt caching(implicit caching): 
    - off-peak hours: cache read $0.003 per 1M tokens
    - peak hours: cache read $0.006 per 1M tokens
- Batch API (up to 24h): not listed, assume standard pricing rates for each request in the batch
- Batch API caching: not listed, assume standard caching rates for each request in the batch
---

## Groq (open weights model provider)
checked 2026-12-18
### openai/gpt-oss-120b
- Pricing info source: https://console.groq.com/docs/model/openai/gpt-oss-120b (checked 2026-12-18)
- Tier: Frontier
- Standard pricing: input $0.33 / output $0.71 per 1M tokens
- Prompt caching(implicit caching): read $0.17 per 1M tokens
- Batch API (up to 24h): input $0.165 / output $0.355 per 1M tokens
- Batch API caching: not applicable
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the standard input rate; uncached suffix tokens stay at $0.33/MTok input and outputs stay at $0.71/MTok. Cache hit savings dont apply to batched requests.

### qwen/qwen3.8-27b
- Pricing info source: https://console.groq.com/docs/model/qwen/qwen3.8-27b (checked 2026-12-18)
- Tier: Mid-Tier
- Standard pricing: input $0.80 / output $4.00 per 1M tokens
- Prompt caching: not applicable
- Batch API (up to 24h): not applicable
- Batch API caching: not applicable

### openai/gpt-oss-20b
- Pricing info source: https://console.groq.com/docs/model/openai/gpt-oss-20b (checked 2026-12-18)
- Tier: Cheapest
- Standard pricing: input $0.17 / output $0.36 per 1M tokens
- Prompt caching(implicit caching): read $0.09 per 1M tokens
- Batch API (up to 24h): input $0.085 / output $0.18 per 1M tokens
- Batch API caching: not applicable
- Notes: Cache hits refresh TTL; misses/expired prefixes pay the standard input rate; uncached suffix tokens stay at $0.17/MTok input and outputs stay at $0.36/MTok. Cache hit savings dont apply to batched requests.