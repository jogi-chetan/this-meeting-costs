# v0.1 verification

Executed in the development environment:
- TypeScript strict check and Vite production build: pass.
- Vitest: 9 tests passed (engineering and sales calculations, India, invalid/zero inputs, long duration, receipt text, timer pause/resume and transitions, and humorous state/time milestones).
- Playwright Chromium: 5 tests passed (role editing, country/preset switching, storage, quick mode, live meter, pause/resume, ending, PNG, reset, validation, 320px viewport, receipt copy, and no external runtime calls).
- Axe-core WCAG 2.0/2.1 A/AA automated checks: zero reported violations for tested ready and ended states at 320px.
- Visual inspection: desktop and 320px / mobile screenshots; adjusted narrow role fields and verified the new headline and status quips.
- Firefox and WebKit: configured in CI but not run here, because standard browser downloads were restricted. Automated axe checks are not a complete accessibility audit.
- GitHub repository and MIT license confirmed. Pages hosting requires the repository to be configured for GitHub Actions.
