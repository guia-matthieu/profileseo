# ProfileSEO

> Free SEO audit + LLM-ready export for your Malt freelance profile.
> Chrome extension + static companion site. No signup, no servers, MIT.

[Install the extension](#install) · [Live site](https://profileseo.fr) · [Source](https://github.com/guia-matthieu/profileseo)

---

## What it does

1. **You install a Chrome extension.** It scrapes your public Malt profile and your private Malt freelancer dashboard stats — only when you're on those pages, with your normal Malt login.
2. **The data is saved in your browser** (`chrome.storage.local`). It never leaves your machine. There is no ProfileSEO backend.
3. **A companion static site reads that data** and renders a deterministic 9-pillar SEO audit (Emmanuel Bismuth's "Optimiser son profil Malt" framework) with concrete recommendations per pillar.
4. **You can export your profile + audit as Markdown, CSV, or JSON.** The Markdown is designed to be pasted into ChatGPT, Claude, or Gemini with a one-line prompt: *"rewrite my Malt profile headline and bio to maximize search visibility, keeping my voice."*

## Why

Generic LinkedIn advice is everywhere. But nobody hands you *your own profile data* in a format your favorite AI can actually digest. ProfileSEO is the missing bridge: scrape → audit → export → let your LLM rewrite.

## What's in the box

```
├── extension/        Chrome MV3 extension (content scripts + popup + service worker)
├── app/              Static Next.js 16 site that reads chrome.storage / localStorage
├── lib/scoring/      Deterministic Bismuth 9-pillar scoring (pure functions, no LLM)
├── lib/client/       localStorage layer + MD/CSV/JSON export functions
└── components/       Shared UI (sidebar, empty state)
```

No backend. No database. No auth. No analytics inside the extension. The companion site uses self-hosted [Umami](https://umami.is) for anonymous pageview counts only.

## Install

### Chrome extension (developer mode for now, Web Store pending review)

1. Clone this repo or download as zip.
2. Open `chrome://extensions/`.
3. Enable **Developer mode** (top right toggle).
4. Click **Load unpacked** → select the `extension/` directory.
5. Visit any page on `malt.fr` while logged in. Sync is automatic.

### Companion site

Open [profileseo.fr/dashboard](https://profileseo.fr/dashboard) after installing the extension. The dashboard reads what the extension saved.

### Self-host

```bash
git clone https://github.com/guia-matthieu/profileseo.git
cd profileseo
npm install
npm run build        # produces a static `out/` directory
# Serve `out/` with any static webserver (Caddy, Nginx, S3, Vercel, Netlify…).
```

## Bismuth 9-Pillar Audit

The scoring engine evaluates your profile against the 9 pillars from Emmanuel Bismuth's *Optimiser son profil Malt* bootcamp:

1. Validated company + availability *(manual check)*
2. Full name + visual consistency
3. Smart day rate (TJM)
4. Strategic skills (max 49)
5. Categories + target sectors *(manual check)*
6. Precise SEO title
7. Client-oriented description (≥1500 chars)
8. Strategic location
9. Social proof: portfolio + reviews + stars *(manual check)*

Pillars marked *manual* can't be verified from the public profile scrape — you confirm them yourself. The engine scores 0-100 with A-F grading.

## Privacy

- Your **profile data and stats stay in your browser** (`chrome.storage.local` for the extension, `localStorage` for the companion site). There is no remote storage.
- The companion site uses **self-hosted Umami** (`analytics.guia.fr`) for anonymous pageview counts only. No cookies. No PII. No third-party tracker. The Umami script is loaded only when `NEXT_PUBLIC_UMAMI_WEBSITE_ID` is set at build time.
- Open the DevTools Network tab while on `/dashboard` — you'll see static asset requests and one Umami beacon. Nothing else.
- The source code is open. Verify everything yourself.

## Contributing

Bug reports and small PRs welcome via GitHub Issues. This is a walk-away open-source release — I don't commit to feature requests or active maintenance. The code is small enough to fork.

## License

MIT. See `LICENSE`.

## Author

Built by [Matthieu Crédou](https://credou.bzh) at [Guia](https://guia.fr). I build AI systems for experts who need to stay in control. ProfileSEO is a proof of pattern: take a vertical (Malt freelancers), give them a deterministic AI-paste-ready asset, walk away.
