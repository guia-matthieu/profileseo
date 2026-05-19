# Contributing

ProfileSEO is a walk-away open-source release. The author doesn't commit to a roadmap or to maintaining feature parity with future Malt UI changes. That said:

## Yes, please

- **Bug reports.** If the extension stops scraping after a Malt UI change, open an issue with the broken selector + a screenshot.
- **Small PRs.** Pillar fixes, copy improvements, translations, accessibility patches. Keep changes minimal and focused.
- **Forks.** If you want to evolve this into something maintained, fork freely under MIT.

## No, thanks

- Feature requests for AI-powered rewriting, account systems, sharing, analytics, leaderboards, or anything that requires a backend. The whole point is no backend.
- Pull requests that add tracking, telemetry, or third-party scripts.

## Local dev

```bash
git clone https://github.com/guia-matthieu/profileseo.git
cd profileseo
npm install
npm run dev          # localhost:3000
npm test             # vitest
npm run build        # static export to out/
```

The Chrome extension lives in `extension/`. Load it unpacked via `chrome://extensions/` (Developer mode).

## Code style

- TypeScript, strict mode.
- No new dependencies without a strong justification — the deliberate goal is a tiny dep tree.
- Pure functions over classes. Client components only when needed.
- Tests via vitest. The scoring engine + export functions are the priority surface to keep tested.
