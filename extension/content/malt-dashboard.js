// ProfileSEO Chrome Extension — Dashboard Stats Sync (local-only)
// Injected on: https://www.malt.fr/dashboard/*
// Fetches Malt API endpoints (same-origin) and writes to chrome.storage.local.
// No backend POST, no auth. Public release v2.0.0.

(async () => {
  const { MALT_DASHBOARD_API, MALT_STATS_ENDPOINTS, STORAGE_KEYS, MESSAGE_TYPES, COMPANION_URL } =
    PROFILESEO_CONFIG;

  // --- Toast notification ---
  function showToast(message, isError = false) {
    const existing = document.getElementById("profileseo-toast");
    if (existing) existing.remove();

    const toast = document.createElement("div");
    toast.id = "profileseo-toast";
    Object.assign(toast.style, {
      position: "fixed",
      bottom: "100px",
      right: "24px",
      padding: "12px 20px",
      borderRadius: "8px",
      background: isError ? "#fef2f2" : "#f0fdf4",
      color: isError ? "#991b1b" : "#166534",
      border: `1px solid ${isError ? "#fecaca" : "#bbf7d0"}`,
      fontFamily: "Inter, system-ui, sans-serif",
      fontSize: "14px",
      fontWeight: "500",
      boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
      zIndex: "999999",
      transition: "opacity 0.3s",
    });
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  // Normalize raw Malt API payloads into the shape lib/client/storage expects.
  function normalizeStats(raw) {
    const visibility = raw["/visibility"] || {};
    const visibilityHistory = raw["/visibility/history"] || {};
    const weeklyKeywords = raw["/stats/keywords?displayPeriod=week"] || {};

    const last30 = (visibilityHistory.history || []).slice(-30);
    const totalViews = last30.reduce((sum, d) => sum + (d.profileViews || 0), 0);
    const totalSearch = last30.reduce((sum, d) => sum + (d.searchHits || 0), 0);

    const keywords = (weeklyKeywords.keywords || []).map((kw) => ({
      term: kw.term,
      position: kw.averagePosition,
      impressions: kw.nbHits,
    }));

    return {
      scrapedAt: new Date().toISOString(),
      views30d: totalViews,
      ctr30d: totalSearch > 0 ? totalViews / totalSearch : undefined,
      conversion30d: visibility.conversionRate,
      keywords,
      raw,
    };
  }

  // --- Sync stats locally ---
  async function syncStats() {
    const fab = document.getElementById("profileseo-fab");
    if (fab) {
      fab.textContent = "...";
      fab.style.pointerEvents = "none";
    }

    try {
      const data = {};
      for (const ep of MALT_STATS_ENDPOINTS) {
        try {
          const r = await fetch(MALT_DASHBOARD_API + ep);
          if (r.ok) data[ep] = await r.json();
        } catch (e) {
          console.warn("ProfileSEO: error fetching", ep, e);
        }
      }

      const fetchedCount = Object.keys(data).length;
      if (fetchedCount === 0) {
        showToast("Couldn't read Malt stats. Are you logged in?", true);
        return;
      }

      const normalized = normalizeStats(data);
      await chrome.storage.local.set({
        [STORAGE_KEYS.stats]: normalized,
        [STORAGE_KEYS.lastSync]: new Date().toISOString(),
      });

      showToast(
        `Stats saved locally (${normalized.keywords.length} keywords). Open ProfileSEO dashboard →`
      );
    } catch (err) {
      console.error("ProfileSEO sync error:", err);
      showToast("Sync error: " + err.message, true);
    } finally {
      if (fab) {
        fab.innerHTML = syncButtonSVG;
        fab.style.pointerEvents = "auto";
      }
    }
  }

  // --- Inject floating action button ---
  const syncButtonSVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M2.5 22v-6h6M2 11.5a10 10 0 0 1 18.8-4.3M22 12.5a10 10 0 0 1-18.8 4.3"/></svg>`;

  const fab = document.createElement("button");
  fab.id = "profileseo-fab";
  fab.title = "ProfileSEO — Sync stats locally";
  fab.innerHTML = syncButtonSVG;
  Object.assign(fab.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    background: "#FC5757",
    color: "white",
    border: "none",
    cursor: "pointer",
    boxShadow: "0 4px 16px rgba(252, 87, 87, 0.4)",
    zIndex: "999998",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
    fontWeight: "bold",
    transition: "transform 0.2s, box-shadow 0.2s",
  });

  fab.addEventListener("mouseenter", () => {
    fab.style.transform = "scale(1.1)";
  });
  fab.addEventListener("mouseleave", () => {
    fab.style.transform = "scale(1)";
  });
  fab.addEventListener("click", syncStats);

  document.body.appendChild(fab);

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === MESSAGE_TYPES.TRIGGER_SYNC) {
      syncStats().then(() => sendResponse({ ok: true }));
      return true;
    }
  });

  // --- Auto-sync once per page load, no auth gate ---
  setTimeout(syncStats, 3000);
})();
