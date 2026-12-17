# Go-to-market plan

## Target user and trigger

The first user is a hands-on engineering manager or staff engineer at a 20–200 person SaaS company, roughly Series A through Series C, whose product already sends at least several million LLM requests each month. They are close enough to the API bill to know it has become material, but do not have a dedicated inference-cost engineer. The trigger is a cloud or provider invoice that jumped after a feature launch, a finance review asking for a forecast, or a team planning a migration from one expensive model to a broader model mix. Their search is specific: “reduce OpenAI API costs”, “LLM prompt caching savings”, or “GPT-6 Luna vs full frontier cost”.

## Where they spend time

The likely early audience reads Hacker News, r/LocalLLaMA, Latent Space, The Sequence, and provider engineering blogs. They join practical communities such as MLOps Community Slack and company engineering Slack groups; they follow hands-on infra and LLMOps engineers on X. I would treat community rules as real constraints: answer a cost question with a worked example, ask moderators before posting a launch link, and avoid implying benchmarks prove a user's workload.

## First 100 users in 30 days, with no paid spend

Days 1–5: publish the calculator with a documented price date, share a reproducible before/after example, and ask five engineers already discussing inference spend to critique the assumptions. Days 6–12: write a technical note showing how a long shared prefix changes cache math, and send it to Latent Space and The Sequence editors as a useful contribution rather than an ad. Days 13–20: answer five relevant Hacker News and Reddit threads with calculations and link only when it directly helps. Days 21–30: run a public “bring one workload” office hour, invite users to submit anonymized workload shapes, then publish what changed in the model matrix. Target 100 completed analyses, not 100 page views.

## A channel Meterline alone can use

Meterline can offer a “capacity-fit review” for users whose estimate crosses the $1,000/month threshold, backed by its actual committed-use inventory and contract terms. A generic calculator cannot honestly turn a modeled discount into available capacity. The handoff should show the estimate first, disclose the 20% placeholder, then ask whether the team wants a human review.

## Week-one numbers

Good early evidence would be 100 qualified visits, 30 completed workload analyses, 10 users who share or save a report, and 5 short conversations with engineers who actually pay API invoices. At least three should share real workload fields and say whether the recommendation is actionable. I would not call a high click-through rate success if users correct token assumptions and still distrust the output. The initial funnel has no proven baseline, so these are hypotheses to revise after the first cohort.
