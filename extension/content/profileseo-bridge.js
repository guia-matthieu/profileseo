// ProfileSEO Chrome Extension — Companion bridge
// Injected on: https://profileseo.fr/*
//
// Copies the scraped Malt data from chrome.storage.local (where content scripts
// on malt.fr write) into window.localStorage (where the static React dashboard
// reads). Dispatches a "profileseo:bridged" CustomEvent on the shared window
// so any mounted dashboard component can re-read its state.

(async () => {
  try {
    const keys = [
      "profileseo:profile",
      "profileseo:edits",
      "profileseo:history",
      "profileseo:stats",
      "profileseo:lastSync",
    ];
    const data = await chrome.storage.local.get(keys);
    const bridged = [];
    for (const k of keys) {
      const v = data[k];
      if (v === undefined || v === null) continue;
      try {
        window.localStorage.setItem(
          k,
          typeof v === "string" ? v : JSON.stringify(v)
        );
        bridged.push(k);
      } catch (_) {
        /* quota or disabled storage — silently skip */
      }
    }
    window.dispatchEvent(
      new CustomEvent("profileseo:bridged", { detail: { keys: bridged } })
    );
  } catch (_) {
    /* chrome.storage unavailable or denied — page falls back to whatever's already in localStorage */
  }
})();
