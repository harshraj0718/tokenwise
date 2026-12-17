# Automated tests

Run with `npm test`.

| File | Coverage |
|---|---|
| `src/lib/engine.test.ts` | Per-million token conversion, non-negative totals, task quality filter, zero-prefix caching, caching calculated on selected model, zero batch share, no routing below a frontier-only bar, sequential commitment math, reconciled savings, no double-counting across levers. |
| `src/lib/intake.test.ts` | Accepts valid catalog output; rejects negative tokens, unknown models, and unknown tasks. |

There are 15 test cases: ten deterministic engine cases and five intake validation/prompt-construction cases. The workflow runs lint, TypeScript checking, and tests on pushes and pull requests targeting `main`.
