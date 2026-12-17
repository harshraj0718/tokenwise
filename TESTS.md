# Automated tests

Run the full suite locally with:

```bash
npm test
```

## Test files (17 tests total)

### 1. `src/lib/engine.test.ts` (10 tests — deterministic cost engine)
- Converts token volumes and per-million token rates to USD (`price`).
- Guarantees non-negative current spend, optimized spend, and monthly savings.
- Enforces task-aware quality filtering (never recommends a `small` model for `chat` when quality is `good`).
- Returns `$0` caching savings when `repeatedPrefixPct` is `0`.
- Applies prompt caching only to the newly recommended model after downgrade (no double-counting on replaced models).
- Returns `$0` batch savings when `batchPct` is `0`.
- Disables small-model routing when quality bar is `frontier`.
- Computes the flat 20% committed-capacity estimate strictly on post-operational spend.
- Reconciles `monthlySavings` exactly with `current - optimized`.
- Verifies the sum of all five lever contributions never exceeds gross savings.

### 2. `src/lib/intake.test.ts` (5 tests — LLM output validation & prompt safety)
- Accepts well-formed workload arrays matching catalog providers and model IDs.
- Rejects negative token counts via Zod schema validation.
- Rejects hallucinated or unknown model IDs outside the published catalog.
- Rejects invalid task type strings.
- Keeps untrusted/adversarial user description text isolated in the `user` message rather than the `system` prompt.

### 3. `src/lib/rateLimit.test.ts` (2 tests — abuse protection & spend ceiling)
- Enforces the per-IP limit of 5 intake requests per hour while isolating distinct IP hashes.
- Enforces the hard `$5/day` UTC spend cap globally across IPs and resets cleanly on UTC day rollover.

CI runs `npm run lint`, `npm run typecheck`, and `npm test` on every push and pull request to `main` via `.github/workflows/ci.yml`.
