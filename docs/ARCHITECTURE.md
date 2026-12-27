# Architecture

Static Vite site, strict TypeScript and CSS, zero runtime network requests. Fonts included as package assets. Relative base path supports arbitrary GitHub Pages project names.

- model.ts: input validation, weighted summary, cost, currency formatting, timestamp-driven meeting state machine.
- rates.ts: independently editable static starter rate cards, designation library and presets. All values unverified illustrative examples.
- share.ts: aggregate summaries, encoded share links and square Canvas PNG card. No account integration; only intentional outbound share actions, no automatic posting.
- receipt.ts: text export and high-resolution Canvas PNG generation.
- main.ts: native HTML input bindings, rendering, local-storage v1 draft and role rate preferences, immutable meeting snapshot.
- styles/main.css: responsive visual system.
- tests/unit: calculation, timer and receipt checks.
- tests/e2e: browser integration and axe WCAG A/AA rules.

## Invariants
Each group is a designation and integer count (1–1000) with a nonnegative hourly rate (0–1,000,000 in the selected currency, two decimals). Max 25 groups. Zero rates are valid. Input strings remain editable until validated. All calculations use the profile's local currency; no FX conversions.

`Cost = sum(quantity × rate) × elapsedMs / 3,600,000`

Round only at formatting. Receipt line amounts may differ from the rounded total by a small rounding difference. Example: 1 VP at USD 200, 1 AVP at USD 150, 3 developers at USD 75, 1 PM at USD 100 = USD 675/hour, USD 337.50 for 30 minutes. Sales = USD 1,090/hour, USD 545 for 30 minutes.

Date.now handles usual inactive-tab timer throttling. System clock changes can affect accuracy; this is a lightweight estimator, not a timesheet. The timer stops on page reload because only draft preferences persist. Storage failure does not prevent use.

## Deployment
GitHub Actions build and test prior to static deploy. No secrets or backend needed. Repository creation, Pages configuration and launch verification are separate from source preparation.
