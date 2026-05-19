# ProfileSEO Chrome Extension v2.0.0

Free, local-only Chrome extension. Scrapes your Malt freelance profile and dashboard stats and writes them to `chrome.storage.local`. The companion site at [profileseo.fr](https://profileseo.fr) reads the same data and renders a Bismuth 9-pillar audit + Markdown/CSV/JSON exports.

**No backend. No signup. No API key. No tracking inside the extension.**

## Install (dev mode)

1. Clone or download this repo.
2. Open `chrome://extensions/` in Chrome.
3. Enable **Developer mode** (top right).
4. Click **Load unpacked** and select the `extension/` directory.
5. Visit [malt.fr/profile/your-handle](https://www.malt.fr) and [malt.fr/dashboard](https://www.malt.fr/dashboard). Sync is automatic.
6. Click the extension icon → **Open dashboard** to see your audit.

## Install (Chrome Web Store)

Coming soon. Once approved, this section will link to the store page.

## Permissions explained

| Permission | Why |
|------------|-----|
| `storage` | Save your scraped profile and stats to `chrome.storage.local` (your machine only). |
| `activeTab` | Read the active Malt tab when you click sync. |
| `https://www.malt.fr/*` | The two content scripts only run on Malt pages. |

No remote permissions. No analytics. No outbound calls to ProfileSEO infrastructure from the extension — the companion website is a separate, optional surface.

## License

MIT. See `LICENSE` at the repo root.
