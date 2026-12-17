# Architecture

```mermaid
flowchart LR
  U[Visitor] --> UI[Next.js workload form]
  UI --> LS[localStorage]
  UI --> ENG[Typed deterministic cost engine]
  UI -->|optional plain English| API[/api/intake]
  API --> RL[Supabase atomic rate and spend gate]
  RL --> LLM[OpenAI JSON response]
  LLM --> VAL[Zod schema and model catalog validation]
  VAL --> UI
  UI -->|email after results| SAVE[/api/reports]
  SAVE --> DB[(Supabase reports + private leads)]
  SAVE --> MAIL[Resend transactional email]
  DB --> PUB[/r/:id public report]
  PUB --> OG[Dynamic Open Graph image]
```

## Data flow

Manual fields and an optional AI draft converge on the same typed `Workload[]`. The client retains manual inputs in local storage and calculates an initial result locally. The AI endpoint accepts at most 4,000 characters, reserves a small fixed cost against a database-enforced $5/day ceiling (with an in-memory fallback limiter for local setups without a database), applies a per-IP request limit, asks for JSON, and validates types, ranges, and catalog membership before returning a draft. Inferred values are marked and editable. Failure leaves the manual path usable.

When a visitor opts in after seeing results, `/api/reports` validates the submitted workloads and recalculates them on the server. It writes a public-safe record to `reports` and email/company to a separate `leads` table. The report page queries only public data. Resend emails the report link. The Open Graph route queries the same public record and renders a savings-card PNG. Public pages never select or serialize lead columns.

## Stack

Next.js App Router and TypeScript keep the small site, API routes, public report, and image route in one deployable application. React is used for the interactive form. Zod validates untrusted inputs. Supabase Postgres persists reports and implements atomic spend/rate checks; Resend provides transactional delivery. The browser runs the cost engine, so the primary product does not require an LLM key or send workload details to a server.

## Cost and latency bounds

The only model call is optional intake. Input length is capped at 4,000 characters, output at 1,800 tokens, request timeout at 12 seconds, and the model is pinned to `gpt-6-luna`. Each request reserves $0.005 before the call; the SQL function serializes the global daily check and per-IP limit, allows at most five intake calls per IP per hour, and rejects requests once the UTC daily reserve would exceed $5. A failed call still consumes its reserve, favoring safety. When the cap is reached, the API returns a clear message and the manual form continues to work. Configure provider account spending limits as a second line of defense because provider billing can change.

## At 10,000 reports/day

I would first add a durable queue for email delivery, partition usage/event tables by date, cache immutable reports at the edge, and move anonymous rate checks to a purpose-built shared limiter while retaining Postgres as the source of truth. I would instrument database query time and report-page cache hit rate before splitting services. Intake remains opt-in and budget-gated; its spend ceiling would need a deliberate capacity decision before increasing.
