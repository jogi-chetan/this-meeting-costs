# This Meeting Costs — Codex instructions

This is Project 01 of the 2027 AI Side Projects Challenge.

## Purpose and scope
Build a single static, mobile-first meeting cost meter. It must feel like an instrument, not a SaaS dashboard. Keep the tone dry, sarcastic and playful about meeting culture while retaining clear, truthful labels for actions, estimated costs and rates. Read docs/PRD.md, docs/DESIGN.md, docs/ARCHITECTURE.md and docs/ROADMAP.md before significant changes.

## Architecture
- Vite + strict TypeScript + semantic HTML + custom CSS. No framework, Tailwind, account, backend, external runtime API or analytics.
- Keep computation, timer state, rate data, UI state and receipt exports separate.
- Cost = sum(quantity × hourly rate) × elapsed milliseconds / 3,600,000. All rates are per person and in a single profile's currency for v1.
- Use wall-clock timestamps, never a tick counter. Only count running segments. Freeze inputs at start and stop accumulation when paused or ended.
- Validate counts, hourly rates and duration. Do not store individual people's names or salaries. Avoid unsafe HTML interpolation; use textContent for user-provided designations.
- Label every included market rate as illustrative, editable and unverified. Do not imply country presets are exchange rates or verified compensation data.
- Preserve local preferences without adding data collection. No network dependencies at runtime.

## Design and accessibility
- Warm paper, carbon, amber; locally bundled Inter + IBM Plex Mono. Strong hierarchy; avoid generic UI.
- Use native labeled inputs and buttons, discernible names, visible keyboard focus, status text (not color alone), and prefer 44px targets. Avoid live-announcing every cent.
- Respect reduced motion and keyboard focus order. Check 320px and desktop sizes; no horizontal scrolling or clipped controls.
- When changing UI, use real browser screenshots and inspect layout, including long roles and large currency values.

## Checks
Run `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` after installing the browsers. Keep Playwright tests for Chromium, Firefox and WebKit. Do not claim unexecuted tests have passed.

Use small reviewable commits, document deviations, and publish after owner approval and passing CI. The owner has approved the initial public release and MIT license.
