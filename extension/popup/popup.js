// ProfileSEO popup — local-only edition. No auth, no API key.
// Surfaces sync status and a button to open the companion dashboard.

const { STORAGE_KEYS, COMPANION_URL } = PROFILESEO_CONFIG;

const els = {
  status: document.getElementById("status-line"),
  openDashboard: document.getElementById("btn-open-dashboard"),
  toggleHighlight: document.getElementById("toggle-highlight"),
  clearData: document.getElementById("btn-clear"),
};

async function refreshStatus() {
  const storage = await chrome.storage.local.get([
    STORAGE_KEYS.profile,
    STORAGE_KEYS.stats,
    STORAGE_KEYS.lastSync,
    STORAGE_KEYS.highlightEnabled,
  ]);

  const hasProfile = !!storage[STORAGE_KEYS.profile];
  const hasStats = !!storage[STORAGE_KEYS.stats];
  const lastSync = storage[STORAGE_KEYS.lastSync];

  if (!hasProfile && !hasStats) {
    els.status.textContent = "Visit your Malt profile or dashboard. Sync is automatic.";
  } else {
    const synced = [hasProfile ? "profile" : null, hasStats ? "stats" : null]
      .filter(Boolean)
      .join(" + ");
    const when = lastSync ? new Date(lastSync).toLocaleString() : "—";
    els.status.textContent = `Local sync OK (${synced}). Last update: ${when}.`;
  }

  if (storage[STORAGE_KEYS.highlightEnabled] === false) {
    els.toggleHighlight.checked = false;
  }
}

els.openDashboard.addEventListener("click", () => {
  chrome.tabs.create({ url: `${COMPANION_URL}/dashboard` });
  window.close();
});

els.toggleHighlight.addEventListener("change", async (e) => {
  await chrome.storage.local.set({
    [STORAGE_KEYS.highlightEnabled]: e.target.checked,
  });
});

els.clearData.addEventListener("click", async () => {
  if (!confirm("Wipe all locally-stored ProfileSEO data?")) return;
  await chrome.storage.local.clear();
  refreshStatus();
});

refreshStatus();
