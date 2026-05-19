// ProfileSEO Chrome Extension — shared constants
// Imported by content scripts and service worker

const PROFILESEO_CONFIG = {
  // Public companion site that reads the synced data via the bridge.
  // The static build lives there; nothing is POSTed back.
  COMPANION_URL: "https://profileseo.fr",

  // Storage keys mirror lib/client/storage.ts on the web side, prefixed
  // for chrome.storage namespace.
  STORAGE_KEYS: {
    profile: "profileseo:profile",
    edits: "profileseo:edits",
    history: "profileseo:history",
    stats: "profileseo:stats",
    lastSync: "profileseo:lastSync",
    highlightEnabled: "profileseo:highlightEnabled",
  },

  MALT_DASHBOARD_API: "https://www.malt.fr/dashboard/freelancer/api",

  MALT_STATS_ENDPOINTS: [
    "/mission/summary",
    "/scoring",
    "/scoring/levels",
    "/visibility",
    "/visibility/history",
    "/stats/keywords?displayPeriod=week",
    "/stats/keywords?displayPeriod=month",
  ],

  MESSAGE_TYPES: {
    SYNC_STATS: "SYNC_STATS",
    SYNC_PROFILE: "SYNC_PROFILE",
    GET_STATUS: "GET_STATUS",
    TRIGGER_SYNC: "TRIGGER_SYNC",
  },

  BADGE: {
    SUCCESS: { text: "✓", color: "#22c55e" },
    ERROR: { text: "!", color: "#ef4444" },
    SYNCING: { text: "...", color: "#863bff" },
    IDLE: { text: "", color: "#863bff" },
  },
};

if (typeof globalThis !== "undefined") {
  globalThis.PROFILESEO_CONFIG = PROFILESEO_CONFIG;
}
