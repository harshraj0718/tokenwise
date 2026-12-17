# Tokenwise

Tokenwise is a free LLM cost checkup for engineering leads and founders who need to understand rising API bills. It compares workload economics across six providers and explains the savings it estimates from right-sized models, caching, batch, routing, and committed capacity.

**Status:** local MVP implemented and verified with lint, TypeScript checks, 15 unit tests, and a production build. Manual cost analysis works without secrets. Supabase-backed report storage, Resend delivery, and AI intake require environment setup. Three screenshots below were captured from the running app. This checkout is not deployed.

## Screenshots

These show the actual local app; the results use illustrative inputs and are not customer data.

![Tokenwise landing page](public/docs/screenshots/landing.jpg)

![Illustrative cost results and report capture](public/docs/screenshots/results.jpg)

![Tokenwise results on a narrow viewport](public/docs/screenshots/mobile.jpg)

Demo video: omitted at the candidate's request.

## Quick start

1. Install Node.js 22 and run `npm install`.
2. Copy `.env.example` to `.env.local`. The cost engine works with every server key left blank.
3. Run `npm run dev` and open `http://localhost:3000`.
4. For saved reports, apply `supabase/schema.sql`, then set the Supabase URL and service role key. For AI intake set `OPENAI_API_KEY`; for transactional email set `RESEND_API_KEY` and a verified `EMAIL_FROM`.
5. Deploy to Vercel or another Next.js host, set the same environment variables, and configure `NEXT_PUBLIC_SITE_URL`.

## Environment

See `.env.example`. `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` must stay server-only. No secret is read by browser code.

## Decisions

1. **Browser-first math:** estimates are instantaneous and still work with AI disabled; calculation does not transmit workload details.
2. **Task-aware tier mapping:** tiers make the MVP explainable, but cannot replace evaluation against a team's own prompts.
3. **Sequential savings:** downgrade first, then cache, batch, routing, and the flat 20% capacity assumption. Later levers act on the balance left after earlier levers.
4. **Supabase rather than a custom server database:** a small project gets durable storage, SQL-level rate limiting, and public reports without introducing a separate API service.
5. **AI only for intake:** a JSON draft removes token-estimation friction; Zod validation and user review keep the model out of the financial calculation.

## Deployment

Not deployed yet. There is no Git remote configured in this checkout. Add the public URL here after deploying and verifying it from a logged-out browser.

## Notes before submission

Three real customer conversations and earlier daily work records were not supplied. `CUSTOMER_CONVERSATIONS.md` stays blank, and `BUILD_LOG.md` records only work observed on the final day. The local history contains commits from today's documented work only; it cannot satisfy the five-day commit requirement without inventing history. A public GitHub repository, deployed URL, configured service credentials, and green remote CI run remain outstanding. The demo video is intentionally omitted at the candidate's request.
