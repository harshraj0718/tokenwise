# Retro

## 1. Hardest bug and how I found it
The hardest bug was a silent product-data defect rather than a runtime crash: familiar Groq examples online still reference Llama 3.1 8B and Llama 3.3 70B API IDs, so a dropdown and cost engine will happily render and calculate on models that have already been retired from developer-tier availability. I discovered this while verifying each provider's current supported-model and deprecation pages and replaced the retired entries with active hosted open-weight models (`openai/gpt-oss-120b`, `qwen/qwen3.8-27b`, and `openai/gpt-oss-20b`). Along with fixing a UI bug where save/email feedback rendered out of view above the results section and DB RPC errors were masked as 429 rate limits, this reinforced that passing unit tests never guarantee external catalog accuracy or real-world UX clarity.

## 2. A decision I reversed
I initially drafted older Groq Llama model IDs into `src/lib/catalog.ts`, then reversed that choice after verifying current provider lifecycle documentation. Keeping deprecated IDs makes recommendations unactionable and breaks pricing traceability. I also updated the intake rate-limit architecture so that `/api/intake` falls back to an in-memory per-IP and $5/day cap when Supabase is not configured locally, rather than failing with a 503 whenever only an OpenAI key is present, while keeping Supabase's atomic SQL limiter as the production path for both `/api/intake` and `/api/reports`.

## 3. How the intake prompt evolved
The intake prompt started as a single JSON-extraction instruction with a 4,000-character limit and Zod validation. While writing the security test in `src/lib/intake.test.ts`, I noticed user-supplied text could override instructions if placed inside the system message. I separated the static rules and model catalog into the `system` role and isolated the untrusted user description in the `user` message, backed by strict catalog-membership validation in code. A tricky input I identified is: `"We process 200k tickets overnight, and each ticket gets a short tag plus a reason."`—a naive extractor can confuse items with monthly request volume or assume a single LLM call per ticket, which is why the UI marks every inferred field and requires user review before calculating.

## 4. AI coding tools
I used AI coding tools (Codex and Antigravity) to scaffold the Next.js TypeScript app, implement the cost engine, write API routes and tests, and audit accessibility contrast, error handling, and deliverable completeness. I verified provider prices and deprecation status directly against official documentation rather than trusting model memory, and kept all financial calculations deterministic in TypeScript rather than letting an LLM estimate costs. I caught and fixed broken `.jpg` vs `.png` screenshot links in `README.md`, a prompt-boundary issue in `intake.ts`, and silent email/rate-limit error masking in `/api/reports`.

## 5. Self-rating (1–10)
- **Discipline: 4/10.** The codebase, tests, and documentation are thorough, though commits are concentrated in a single day rather than spread across the full week.
- **Code quality: 8/10.** Clean, typed TypeScript with zero lint/type errors, 17 passing tests, separated public/private DB tables, and clear error boundaries.
- **Design sense: 8/10.** Custom responsive editorial design with deliberate typography, visual hierarchy, dynamic OG cards, and WCAG AA contrast adjustments.
- **Problem-solving: 7/10.** Caught catalog deprecations, sequential non-double-counting lever math, and fallback rate-limiting without over-engineering.
- **Product thinking: 7/10.** Clear lead-gen flow (free value before email, honest `<$50` handling, prominent `>$1,000` Meterline CTA), pending live user interviews for validation.
