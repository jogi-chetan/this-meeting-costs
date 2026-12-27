# This Meeting Costs.

**This could've been an email.**

A taxi meter for meetings. Watch your 'quick sync' turn into a line item. Invite one VP, three developers and a project manager, then watch the total tick up in real time. End the meeting and get a receipt for all that alignment.

Free to use. Unlike the meeting.

**Project 01 — 2027 AI Side Projects Challenge**. A small, browser-only meeting cost meter inspired by taxi meters and thermal receipts.

## Run locally

Node.js 22+ (or 24 LTS) and npm are required.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. No account, server database, runtime API or analytics is needed.

## What it does

- **Quick:** number of people × editable average hourly cost.
- **Detailed:** individual role groups with a quantity and hourly rate per person. Start with Engineering, Sales or Leadership presets; add custom designations.
- Eight local-currency rate profiles: US, India, UK, Germany, Singapore, UAE, Canada and Australia.
- Estimated cost for a planned duration, a live timestamp-driven meter, pause/resume, end and reset.
- An itemized receipt, copyable as text or downloadable as PNG.
- A privacy-preserving social share card with X/Twitter and WhatsApp prefilled results, Facebook link + copyable caption, and Instagram native image sharing or PNG download. No roles or individual rates in the public card.
- Draft settings and edited role rates stay in local browser storage. Sessions do not persist across a page reload.

All preset values are **illustrative starting inputs**, not verified salary, compensation, employment-cost or foreign-exchange data. Customize them to reflect your own estimates. Changing country changes the rate profile and currency, not the exchange rate. The app does not imply an expensive meeting is wasteful, and estimated labor cost is not actual financial loss.

## Test and build

```sh
npm run typecheck
npm test
npm run build
npx playwright install --with-deps chromium firefox webkit
npm run test:e2e
```

## GitHub Pages

The prepared GitHub Actions workflows run TypeScript, unit tests, browser tests and the static production build. In the repository, select **Settings → Pages → Build and deployment → Source → GitHub Actions**. The deploy workflow runs on pushes to main or manually. It must pass tests before publishing.

Project URL: https://jogi-chetan.github.io/this-meeting-costs/

The relative Vite base supports deployment as a GitHub Pages project site.

## Design and development

- [Product requirements](docs/PRD.md)
- [Design system](docs/DESIGN.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Codex project guidance](AGENTS.md)

Source license: [MIT](LICENSE). Bundled font packages use their own SIL Open Font License.

### v0.4 / v0.5
The receipt's public card is a 1080×1080 PNG rendered locally from aggregate values only. Share it through the browser's native file share sheet, or copy/download the image and open a platform to attach it. The OS controls which destinations are available; the site cannot select one or guarantee an upload.

The Wall of Wasted Time is a small curated collection of actual public posts. Original platform embeds load only when the visitor opts in; every card links directly to its source, even if an embed is blocked or removed. No scraping, copied screenshots, invented posts, or paid social APIs. To refresh, review and update `src/lib/wall-data.ts` and its curation date. The X sources are linked from [Owl Labs' meeting tweet roundup](https://resources.owllabs.com/blog/tweets-about-meetings).
