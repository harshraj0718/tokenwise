# Model quality tiers

Tiers are a screening heuristic, not a promise that a model preserves a team's exact output quality. The app uses the same broad tier labels across six provider catalogs and task-specific minimum bars. Benchmarks do not transfer perfectly to production prompts. Run side-by-side evaluations before routing production traffic.

## Evidence

| Provider / tier | Catalog models | Evidence and judgment |
|---|---|---|
| OpenAI frontier | GPT-6.3 Astra | Provider model comparison and benchmark documentation: [OpenAI model comparison](https://developers.openai.com/api/docs/models/compare). Frontier placement is based on the provider's highest-capability family. |
| OpenAI mid | GPT-6.1 Terra | Same family and provider comparison; mid-tier judgment based on positioning and quality/cost trade-off. |
| OpenAI small | GPT-6 Luna | Provider positions Luna as the cost-efficient small model; suitable candidate for simple classification/summarisation, not assumed equivalent on agentic work. |
| Anthropic frontier | Claude Opus 4.8 | [Anthropic model overview](https://docs.anthropic.com/en/docs/about-claude/models/overview) and published benchmark cards. Highest-capability family placement. |
| Anthropic mid | Claude Sonnet 4.6 | Anthropic model overview and benchmarks; balanced capability/cost placement. |
| Anthropic small | Claude Haiku 4.5 | Anthropic model overview; fast and smaller model placement. |
| Google frontier | Gemini 3.1 Pro Preview | [Gemini model docs](https://ai.google.dev/gemini-api/docs/models) and public evaluations listed there. Pro family placement; preview status means validate availability. |
| Google mid | Gemini 3 Flash Preview | Gemini docs describe Flash as an efficiency model; legacy preview status is a material caveat. |
| Google small | Gemini 3.1 Flash-Lite | Provider describes it as cost-efficient for high-volume agentic and simple data processing: [Gemini pricing/models](https://ai.google.dev/gemini-api/docs/pricing). |
| Mistral frontier | Mistral Large 4 | [Mistral model catalog](https://docs.mistral.ai/models) describes its strongest agentic/coding position; use provider's published model cards. |
| Mistral mid | Ministral 3 14B | [Mistral pricing/model catalog](https://docs.mistral.ai/inference/pricing) lists the current Ministral sizes; 14B is placed mid by relative size and capability, a judgment call. |
| Mistral small | Ministral 3 3B | Mistral's pricing/model catalog lists a 3B size at the lowest cost in this family; small placement follows size and price. |
| DeepSeek frontier | V4 Pro | [DeepSeek V4 Pro release benchmarks](https://api-docs.deepseek.com/news/news260813/) include agentic and coding evaluations; highest current public tier. |
| DeepSeek mid | V4.1 Flash thinking | [DeepSeek change log](https://api-docs.deepseek.com/updates/) publishes capability results; cheaper Flash family. |
| DeepSeek small | V4.1 Flash non-thinking profile | Same API ID and public price as mid, but no-thinking mode is a lower-compute operational profile, not a separate model. The UI uses a distinct internal profile ID; explicit judgment/known catalog limitation. |
| Groq-hosted open weights frontier | GPT OSS 120B | [Groq model list](https://console.groq.com/docs/models) identifies it as flagship open-weight; model card lists reasoning/tool capabilities. |
| Groq-hosted open weights mid | Qwen 3.8 27B | Groq model list and provider linked benchmarks; intermediate parameter scale is used as a proxy (judgment). |
| Groq-hosted open weights small | GPT OSS 20B | Groq model list and open model card; smaller parameter count and price are the evidence, not a claim of equivalent quality. |

## Task bars in the MVP

| Task | Must stay frontier | Good enough is fine | Cheapest that works |
|---|---|---|---|
| Chat | frontier | mid+ | small+ |
| Classification / extraction | frontier | small+ | small+ |
| Summarisation | frontier | small+ | small+ |
| Code generation | frontier | mid+ | small+ |
| RAG / Q&A | frontier | mid+ | small+ |
| Agentic / multi-step | frontier | mid+ | small+ |

Classification and summarisation allow small models to meet the “good enough” bar; other tasks require at least mid-tier for that bar. This remains a coarse product judgment, not a benchmark-derived guarantee. Improve it with benchmark-grounded task-specific matrices and real prompt evaluations before claiming production suitability.
