# Tokenwise

Tokenwise is a free LLM cost optimizer built for Meterline that helps engineering leads and founders audit rising API bills in under two minutes. Visitors describe their workloads in plain English or via a persistent form, get an instant deterministic cost breakdown across six providers (downgrade, prompt caching, batch pricing, routing, and Meterline committed capacity), and save or share a stripped public report URL with a dynamic Open Graph preview.

**Live deployment:** _Pending Vercel deployment — add your deployed URL here after `vercel --prod`._  
**Demo video:** _Add your 1–2 minute Loom/YouTube walkthrough link here before submitting._

## Screenshots

![Tokenwise landing page](public/docs/screenshots/landing.png)

![Tokenwise cost breakdown and report save form](public/docs/screenshots/result.png)

![Tokenwise mobile results view](public/docs/screenshots/mobile.png)

## Quick start

### 1. Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. Manual cost calculation works out of the box with zero API keys.

### 2. Enable saved reports, email delivery, and AI intake

1. **Database (Supabase):** Create a Supabase project, run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor, and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
2. **Email delivery (Resend):** Create a Resend API key, verify a sender domain (or use Resend's sandbox sender for testing), and set `RESEND_API_KEY` and `EMAIL_FROM` in `.env.local`.
3. **Plain-English AI intake (OpenAI):** Set `OPENAI_API_KEY` in `.env.local` (optionally set `OPENAI_INTAKE_MODEL`, defaults to `gpt-6-luna`).

### 3. Environment variables

| Variable | Required for | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Share links & OG tags | Set to `http://localhost:3000` locally or your production URL |
| `OPENAI_API_KEY` | Plain-English intake (`/api/intake`) | Server-only; never exposed to client |
| `OPENAI_INTAKE_MODEL` | Optional intake model override | Defaults to `gpt-6-luna` |
| `SUPABASE_URL` | Saving & reading reports (`/r/[id]`) | Server-only |
| `SUPABASE_SERVICE_ROLE_KEY` | Postgres writes & RPC rate limit | Server-only; RLS blocks anon/auth access |
| `RESEND_API_KEY` | Transactional report emails | Server-only |
| `EMAIL_FROM` | Transactional report emails | Must be a verified Resend sender address |

### 4. Deploy to Vercel

1. Push this repository to a public GitHub repo (`git push -u origin main`).
2. Import the repo in Vercel and add the environment variables above.
3. Set `NEXT_PUBLIC_SITE_URL` to your `https://your-app.vercel.app` URL and redeploy.

## Decisions

1. **Browser-first deterministic math:** Cost calculation runs locally in TypeScript so estimates are instantaneous, work with AI disabled, and never send workload data unless the user explicitly saves a report.
2. **Task-aware tier mapping:** Quality tiers (`frontier`, `mid`, `small`) are mapped per task type rather than globally, keeping simple tasks like classification eligible for small models without risking agentic/code quality.
3. **Sequential, non-overlapping levers:** Levers apply in order—model downgrade → prompt caching → batch → routing → 20% Meterline committed capacity—with each subsequent lever computed on the remaining spend so savings are never double-counted.
4. **Supabase Postgres + SQL RPC for persistence and abuse protection:** Storing public reports separately from private `leads` data and enforcing the `$5/day` cap + per-IP rate limits inside an atomic Postgres function keeps secrets and PII isolated.
5. **AI restricted strictly to intake:** An LLM only translates messy prose into editable `Workload` fields validated by Zod and catalog checks; it never touches pricing or savings math.
