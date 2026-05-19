"use client";

import { useEffect, useState } from "react";
import { statsStore, type StoredStats } from "@/lib/client/storage";
import { EmptyState } from "@/components/empty-state";

export default function KeywordsPage() {
  const [stats, setStats] = useState<StoredStats | null>(null);

  useEffect(() => {
    setStats(statsStore.read());
  }, []);

  const keywords = stats?.keywords ?? [];

  if (keywords.length === 0) {
    return (
      <EmptyState
        title="No keyword data yet"
        description="The extension fetches keyword stats from your Malt freelancer dashboard. Visit it after installing."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Keywords</h1>
      <div className="bg-white rounded-2xl border border-[#e5e7eb] overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-[#fafafa] text-left">
            <tr>
              <th className="px-4 py-2 font-semibold">Term</th>
              <th className="px-4 py-2 font-semibold text-right">Position</th>
              <th className="px-4 py-2 font-semibold text-right">Impressions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1f1f1]">
            {keywords.map((kw) => (
              <tr key={kw.term}>
                <td className="px-4 py-2">{kw.term}</td>
                <td className="px-4 py-2 text-right">{kw.position ?? "—"}</td>
                <td className="px-4 py-2 text-right">{kw.impressions ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
