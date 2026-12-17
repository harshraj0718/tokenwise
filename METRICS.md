# Metrics

## North Star

**Qualified, validated monthly savings identified per month.** Count a report only when the person confirms their rough workload inputs and the engine identifies savings above $50/month. This matches the product's real job: help a team discover a credible optimization. It is stronger than daily active users because cost audits happen periodically, and a person who runs one trustworthy report can be more valuable than a daily casual visitor.

## Input metrics

1. **Completed workload analyses per qualified visitor.** Indicates whether the form is understandable and whether token fields create friction.
2. **Assumption confirmation rate.** After seeing the report, ask whether request volume, token sizes, cache share, and batch share are close. This is an early trust and data-quality signal.
3. **High-savings handoff acceptance.** Among users over the $1,000/month threshold, measure how many request Meterline's capacity-fit review. Keep this distinct from report email capture.

## First instrumentation

Instrument anonymous events for landing view, intake draft requested/succeeded/failed, line added/removed, estimate calculated, save form opened/submitted, and report shared. Do not log raw workload descriptions, email, or company in analytics. Include catalog version, source-check date, device class, savings band (not exact value), and whether the user corrected inferred fields. Set a retention window and disclose it before enabling a third-party analytics provider.

## Direction-change threshold

If fewer than 20% of qualified visitors finish a report after 100 visits, simplify the input or add a CSV path. If more than half of completed users say the tier recommendation is not trustworthy after three rounds of 10 interviews, stop optimizing conversion and invest in benchmark transparency and user-owned evals. If users value price alerts but rarely return to the calculator, shift the product toward opt-in report refreshes rather than trying to manufacture daily engagement.
