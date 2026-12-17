# Pricing sources

All figures are USD per 1M tokens, checked on **2026-12-17**. Prices reflect public list snapshots; regional, long-context, and contract pricing can vary. DeepSeek varies by peak/off-peak hours, so the engine uses peak list rates as a conservative baseline.

## OpenAI
- GPT-6.3 Astra (`gpt-6.3-astra`): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- GPT-6.1 Terra (`gpt-6.1-terra`): input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- GPT-6 Luna (`gpt-6-luna`): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-17
- Prompt caching: cached input read $0.40 (Astra) / $0.05 (Terra) / $0.01 (Luna) per 1M tokens; batch 50% discount — https://developers.openai.com/api/docs/pricing — checked 2026-12-17

## Anthropic
- Claude Opus 4.8 (`claude-opus-4-8`): input $5.00 / output $25.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Sonnet 4.6 (`claude-sonnet-4-6`): input $3.00 / output $15.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Claude Haiku 4.5 (`claude-haiku-4-5`): input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17
- Prompt caching: cache read $0.50 (Opus) / $0.30 (Sonnet) / $0.10 (Haiku) per 1M tokens (write TTL surcharge omitted from simplified MVP estimator); batch 50% discount — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-17

## Google (Gemini)
- Gemini 3.1 Pro Preview (`gemini-3.1-pro-preview`): input $2.00 / output $12.00 per 1M tokens (≤200k context) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Gemini 3 Flash Preview (`gemini-3-flash-preview`): input $0.50 / output $3.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`): input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17
- Prompt caching: cached input read $0.20 (Pro) / $0.05 (Flash) / $0.025 (Flash-Lite) per 1M tokens (cache storage fee excluded); batch 50% discount — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-17

## Mistral
- Mistral Large 4 (`mistral-large-4`): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Ministral 3 14B (`ministral-3-14b`): input $0.20 / output $0.20 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Ministral 3 3B (`ministral-3-3b`): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-17
- Prompt caching: cached input read $0.07 (Large 4) / $0.02 (14B) / $0.01 (3B) per 1M tokens; batch 50% discount — https://docs.mistral.ai/inference/pricing — checked 2026-12-17

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- DeepSeek V4.1 Flash · thinking (`deepseek-flash-thinking`, API ID `deepseek-flash`): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- DeepSeek V4.1 Flash · non-thinking (`deepseek-flash-fast`, API ID `deepseek-flash`): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17
- Prompt caching: peak cache hit $0.044 (V4 Pro) / $0.006 (Flash) per 1M tokens; batch pricing not listed — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-17

## Groq (hosted open-weight)
- GPT OSS 120B (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Qwen 3.8 27B (`qwen/qwen3.8-27b`): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- GPT OSS 20B (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-17
- Prompt caching & batch: not listed on Groq developer pricing — https://console.groq.com/docs/models — checked 2026-12-17

## Calculator assumptions
- Prompt caching assumes an 80% cache hit rate on the user's repeated prefix share, applied to the recommended model only (never double-counted on a replaced model).
- Batch pricing assumes a 50% discount on eligible traffic where the provider offers a batch API.
- Routing assumes 20% of traffic is easy and routes half of that subset (10% net) to the cheapest catalog small model when the quality bar allows it.
- Meterline committed capacity assumes a flat 20% discount applied after operational levers.
- `/api/intake` is pinned to `gpt-6-luna` ($0.10 input / $0.50 output per 1M tokens), capped at 4,000 input characters, 1,800 output tokens, and $0.005 reserved per request under a $5.00/day UTC cap.
