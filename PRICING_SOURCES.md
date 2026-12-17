# Pricing sources

All figures are USD per 1M tokens. Checked 2026-12-17. They are list-price snapshots; provider pricing, availability, region, long context, and contract rates change. The app does not model taxes, tool-call charges, storage fees, or all tier-specific pricing. DeepSeek varies peak/off-peak; the calculator uses peak list rates as a conservative baseline.

## OpenAI

Source: [OpenAI API pricing](https://developers.openai.com/api/docs/pricing) — checked 2026-12-17.

| Model | Input | Output | Cached input | Batch |
|---|---:|---:|---:|---|
| GPT-6.3 Astra | $8.00 | $40.00 | $0.40 | Available |
| GPT-6.1 Terra | $1.00 | $5.00 | $0.05 | Available |
| GPT-6 Luna | $0.10 | $0.50 | $0.01 | Available |

## Anthropic

Source: [Claude API pricing](https://platform.claude.com/docs/en/about-claude/pricing) — checked 2026-12-17. Cache read rate is shown; write pricing depends on cache TTL and is omitted from the simplified estimate.

| Model | Input | Output | Cache read | Batch |
|---|---:|---:|---:|---|
| Claude Opus 4.8 | $5.00 | $25.00 | $0.50 | 50% discount |
| Claude Sonnet 4.6 | $3.00 | $15.00 | $0.30 | 50% discount |
| Claude Haiku 4.5 | $1.00 | $5.00 | $0.10 | 50% discount |

## Google Gemini

Source: [Gemini Developer API pricing](https://ai.google.dev/gemini-api/docs/pricing) — checked 2026-12-17. Cache storage fees and context-length pricing are excluded; current catalog models use standard token pricing.

| Model | Input | Output | Cached input | Batch |
|---|---:|---:|---:|---|
| Gemini 3.1 Pro Preview | $2.00 (≤200k) | $12.00 | $0.20 | 50% discount |
| Gemini 3 Flash Preview | $0.50 | $3.00 | $0.05 | 50% discount |
| Gemini 3.1 Flash-Lite | $0.25 | $1.50 | $0.025 | 50% discount |

Gemini 3 Flash Preview is labeled a legacy preview model by Google; confirm availability before relying on it in a production stack.

## Mistral

Source: [Mistral API pricing](https://docs.mistral.ai/inference/pricing) — checked 2026-12-17.

| Model | Input | Output | Cached input | Batch |
|---|---:|---:|---:|---|
| Mistral Large 4 | $0.70 | $2.10 | $0.07 | 50% discount |
| Ministral 3 14B | $0.20 | $0.20 | $0.02 | 50% discount |
| Ministral 3 3B | $0.10 | $0.10 | $0.01 | 50% discount |

## DeepSeek

Source: [DeepSeek model pricing](https://api-docs.deepseek.com/quick_start/pricing/) — checked 2026-12-17. Engine uses peak price; cache-hit values are the published peak rates.

| API model/profile | Input | Output | Cache hit | Batch |
|---|---:|---:|---:|---|
| DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 | Not listed |
| DeepSeek V4.1 Flash (thinking profile; app ID `deepseek-flash-thinking`, API ID `deepseek-flash`) | $0.30 | $1.20 | $0.006 | Not listed |
| DeepSeek V4.1 Flash (non-thinking profile; app ID `deepseek-flash-fast`, API ID `deepseek-flash`) | $0.30 | $1.20 | $0.006 | Not listed |

The provider has two public API families rather than three independently priced sizes. The third catalog entry is an operating profile of Flash, not a distinct model. This is a known MVP limitation and should be changed if a separate smaller DeepSeek API model is published.

## Groq-hosted open-weight models

Source: [Groq supported models and pricing](https://console.groq.com/docs/models) — checked 2026-12-17. Older Llama 3.1/3.3 API IDs are retired for developer-tier workloads; this catalog uses active open-weight models.

| Model | Input | Output | Cache | Batch |
|---|---:|---:|---:|---|
| GPT OSS 120B | $0.33 | $0.71 | not listed | Not listed |
| Qwen 3.8 27B | $0.80 | $4.00 | not listed | Not listed |
| GPT OSS 20B | $0.17 | $0.36 | not listed | Not listed |

## Calculator assumptions

The current engine applies cache reads at an assumed 80% hit rate over the repeated prefix, before batch pricing; provider-specific write or storage charges are not included. Batch discount is 50% on the user-entered eligible traffic where listed. Meterline's committed-capacity discount is a hypothetical 20% after workload-level levers. These assumptions are disclosed in the UI and must be reviewed before launch.

The optional intake endpoint is pinned to GPT-6 Luna. At the checked OpenAI list rate ($0.10 input / $0.50 output per million tokens), its 4,000-character input and 1,800-token output cap fit below the $0.005 per-call reserved amount under ordinary tokenization. The SQL daily cap therefore limits reserved API spend to $5; re-check model pricing and tokenization before launch.
