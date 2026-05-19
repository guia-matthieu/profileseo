"use client";

import { useEffect, useState } from "react";
import { historyStore, type ProfileHistoryEntry } from "@/lib/client/storage";
import { EmptyState } from "@/components/empty-state";

export default function HistoryPage() {
  const [entries, setEntries] = useState<ProfileHistoryEntry[]>([]);

  useEffect(() => {
    setEntries(historyStore.read());
  }, []);

  if (entries.length === 0) {
    return (
      <EmptyState
        title="No history yet"
        description="Each time you sync your Malt profile via the extension, a snapshot is kept locally (max 10)."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">History</h1>
      <div className="bg-white rounded-2xl border border-[#e5e7eb] divide-y divide-[#f1f1f1]">
        {entries.map((e, i) => (
          <div key={i} className="p-4 flex justify-between items-center text-sm">
            <div>
              <p className="font-semibold">{e.profile.name ?? "—"}</p>
              <p className="text-[#6b7280] text-xs">{e.profile.headline ?? ""}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-[#6b7280]">{new Date(e.scrapedAt).toLocaleString()}</p>
              <p className="text-xs">{e.profile.skills?.length ?? 0} skills</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
