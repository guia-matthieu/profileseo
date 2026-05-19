// ProfileSEO Chrome Extension — Service Worker (MV3), local-only edition.
// Content scripts now write directly to chrome.storage.local. The service
// worker only handles status queries and tab-open requests from the popup.

importScripts("../lib/config.js");

const { STORAGE_KEYS, MESSAGE_TYPES, BADGE, COMPANION_URL } = PROFILESEO_CONFIG;

function setBadge(state) {
  chrome.action.setBadgeText({ text: state.text });
  chrome.action.setBadgeBackgroundColor({ color: state.color });
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handleMessage(message)
    .then(sendResponse)
    .catch((err) => sendResponse({ error: err.message }));
  return true; // keep channel open for async response
});

async function handleMessage(message) {
  const { type } = message;

  switch (type) {
    case MESSAGE_TYPES.GET_STATUS: {
      const storage = await chrome.storage.local.get([
        STORAGE_KEYS.profile,
        STORAGE_KEYS.stats,
        STORAGE_KEYS.lastSync,
      ]);
      return {
        ok: true,
        hasProfile: !!storage[STORAGE_KEYS.profile],
        hasStats: !!storage[STORAGE_KEYS.stats],
        lastSync: storage[STORAGE_KEYS.lastSync] || null,
        companionUrl: COMPANION_URL,
      };
    }

    case "OPEN_COMPANION": {
      const url = `${COMPANION_URL}/dashboard`;
      chrome.tabs.create({ url });
      return { ok: true };
    }

    default:
      throw new Error("Unknown message type: " + type);
  }
}

setBadge(BADGE.IDLE);
