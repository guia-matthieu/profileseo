// Pure-client localStorage layer. All ProfileSEO state lives here — the public
// build has no backend, no database, no auth. The Chrome extension writes the
// same shapes into chrome.storage.local and the companion page bridges them
// into window.localStorage at /dashboard mount time.

export const STORAGE_KEYS = {
  profile: "profileseo:profile",
  edits: "profileseo:edits",
  history: "profileseo:history",
  stats: "profileseo:stats",
} as const;

export type StoredProfile = {
  scrapedAt: string;
  url?: string;
  name?: string;
  headline?: string;
  image?: string;
  dailyRate?: string;
  location?: string;
  experience?: string;
  responseRate?: string;
  responseTime?: string;
  bio?: string;
  skills?: string[];
};

export type StoredEdits = {
  updatedAt: string;
  headline?: string;
  bio?: string;
  skills?: string[];
};

export type StoredStats = {
  scrapedAt: string;
  views30d?: number;
  ctr30d?: number;
  conversion30d?: number;
  keywords?: Array<{ term: string; position?: number; impressions?: number }>;
  raw?: unknown;
};

export type ProfileHistoryEntry = {
  scrapedAt: string;
  profile: StoredProfile;
};

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* quota exceeded or disabled storage — silently no-op */
  }
}

export const profileStore = {
  read: () => read<StoredProfile>(STORAGE_KEYS.profile),
  write: (p: StoredProfile) => write(STORAGE_KEYS.profile, p),
};

export const editsStore = {
  read: () => read<StoredEdits>(STORAGE_KEYS.edits),
  write: (e: StoredEdits) => write(STORAGE_KEYS.edits, e),
};

export const statsStore = {
  read: () => read<StoredStats>(STORAGE_KEYS.stats),
  write: (s: StoredStats) => write(STORAGE_KEYS.stats, s),
};

export const historyStore = {
  read: (): ProfileHistoryEntry[] => read<ProfileHistoryEntry[]>(STORAGE_KEYS.history) ?? [],
  append: (entry: ProfileHistoryEntry, max = 10) => {
    const current = historyStore.read();
    const next = [entry, ...current].slice(0, max);
    write(STORAGE_KEYS.history, next);
  },
};
