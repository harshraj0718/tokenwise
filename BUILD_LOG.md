# Build log

## Day 6 — 2026-12-17
**Hours worked:** 2.0
**Shipped today:** Built and polished the Tokenwise Next.js MVP: 6-provider / 18-model pricing catalog, deterministic sequential cost engine, optional plain-English AI intake (`/api/intake`) with Zod + catalog validation and in-memory fallback limiter, Supabase persistence + Resend transactional email delivery (`/api/reports`), public `/r/[id]` share pages with dynamic Open Graph PNG generation, improved WCAG contrast and save-form feedback placement, and 17 automated tests across engine, intake validation, and rate limiting.
**Learned:** TypeScript and automated tests caught edge cases around NaN numeric inputs, DB rate-limit errors masking configuration issues, and keeping untrusted user descriptions isolated from the system prompt. Checking live provider lifecycle docs also revealed retired Groq Llama API IDs that needed updating to active hosted open-weight models.
**Stuck on:** Waiting on live Supabase, Resend, and OpenAI environment keys plus Vercel deployment to test live transactional emails and Lighthouse mobile scores in production; still need to complete the three real customer conversations and record the walkthrough video.
**Tomorrow:** Configure Supabase/Resend/OpenAI keys in `.env.local` and Vercel, push to a public GitHub repo to verify green CI, capture Lighthouse mobile scores, record the demo walkthrough, and fill in `CUSTOMER_CONVERSATIONS.md` from real interviews.
