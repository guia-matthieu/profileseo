"use client";

import { useEffect, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  profileStore,
  statsStore,
  type StoredProfile,
  type StoredStats,
} from "@/lib/client/storage";
import { scoreProfile } from "@/lib/scoring/bismuth";
import { toMarkdown, toCSV, toJSON } from "@/lib/client/export";
import { EmptyState } from "@/components/empty-state";

function download(filename: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function bytes(n: number): string {
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}

export default function ExportPage() {
  const [profile, setProfile] = useState<StoredProfile | null>(null);
  const [stats, setStats] = useState<StoredStats | null>(null);

  useEffect(() => {
    const refresh = () => {
      setProfile(profileStore.read());
      setStats(statsStore.read());
    };
    refresh();
    window.addEventListener("profileseo:bridged", refresh);
    return () => window.removeEventListener("profileseo:bridged", refresh);
  }, []);

  const exports = useMemo(() => {
    if (!profile) return null;
    const score = scoreProfile(profile);
    return {
      score,
      md: toMarkdown(profile, score, stats),
      csv: toCSV(profile, score, stats),
      json: toJSON(profile, score, stats),
    };
  }, [profile, stats]);

  if (!profile || !exports) {
    return (
      <EmptyState
        title="No profile to export"
        description="Install the extension and sync your Malt profile first."
      />
    );
  }

  const safeName = (profile.name ?? "profile").toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Export</h1>
      <p className="text-sm text-[#6b7280]">
        Your profile + Bismuth audit + stats, in a format your favorite LLM can read.
        Files are generated in your browser — nothing leaves your machine.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          onClick={() => download(`${safeName}-${today}.md`, "text/markdown", exports.md)}
          className="bg-[#1a1a2e] text-white p-4 rounded-2xl text-left hover:bg-black transition-colors"
        >
          <p className="font-semibold">Download Markdown</p>
          <p className="text-xs opacity-70 mt-1">Best for ChatGPT / Claude / Gemini</p>
          <p className="text-xs opacity-50 mt-2">{bytes(new Blob([exports.md]).size)}</p>
        </button>
        <button
          onClick={() => download(`${safeName}-${today}.csv`, "text/csv", exports.csv)}
          className="bg-white border border-[#e5e7eb] p-4 rounded-2xl text-left hover:bg-[#fafafa] transition-colors"
        >
          <p className="font-semibold">Download CSV</p>
          <p className="text-xs text-[#6b7280] mt-1">For Numbers / Excel / Sheets</p>
          <p className="text-xs text-[#9ca3af] mt-2">{bytes(new Blob([exports.csv]).size)}</p>
        </button>
        <button
          onClick={() => download(`${safeName}-${today}.json`, "application/json", exports.json)}
          className="bg-white border border-[#e5e7eb] p-4 rounded-2xl text-left hover:bg-[#fafafa] transition-colors"
        >
          <p className="font-semibold">Download JSON</p>
          <p className="text-xs text-[#6b7280] mt-1">For developers / pipelines</p>
          <p className="text-xs text-[#9ca3af] mt-2">{bytes(new Blob([exports.json]).size)}</p>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-[#e5e7eb] p-6">
        <h2 className="font-semibold mb-4">Preview (Markdown)</h2>
        <div className="prose prose-sm max-w-none">
          <ReactMarkdown>{exports.md}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
