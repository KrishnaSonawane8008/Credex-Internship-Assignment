# Metrics

**North Star metric:** Completed high-signal reports per month (reports where estimated monthly savings are `>= $50` or a user saves/exports the report). Daily active users is the wrong metric for a tool teams revisit a few times a year or after billing spikes.

## Three Input Metrics

1. **Intake-to-report completion rate:** Share of visitors who finish either plain-English extraction or manual line entry.
2. **Honest-outcome engagement rate:** Share of users who either click "Save report" (high/moderate savings) or "Notify me on price drops" (low/zero savings).
3. **Share/export rate:** Share of completed reports copied or exported for team review.

## What to Instrument First

Track `calculator_submitted`, `intake_fallback_triggered`, `report_saved`, and `meterline_cta_clicked` (without storing raw prompt text), plus server-side `llm_cap_hit` counters.

## Kill / Pivot Trigger

If fewer than `5%` of completed reports with `> $1,000/month` implied spend trigger a save or call-booking action after 200+ sessions, revisit either the model-tier trust UX or the target customer segment.
