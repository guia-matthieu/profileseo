"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { profileStore, statsStore, type StoredProfile, type StoredStats } from "@/lib/client/storage";
import { scoreProfile } from "@/lib/scoring/bismuth";
import { EmptyState } from "@/components/empty-state";

const GRADE_COLOR: Record<string, string> = {
  A: "#15803d",
  B: "#65a30d",
  C: "#ca8a04",
  D: "#ea580c",
  F: "#dc2626",
};

export default function OverviewPage() {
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

  const score = useMemo(() => (profile ? scoreProfile(profile) : null), [profile]);

  if (!profile || !score) {
    return (
      <EmptyState
        title="No profile data yet"
        description="Install the ProfileSEO extension, then visit your Malt profile page. Your data stays in your browser — we have no servers."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Overview</h1>

      <div className="bg-white rounded-2xl p-6 border border-[#e5e7eb]">
        <div className="flex items-center gap-6 mb-4">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white"
            style={{ backgroundColor: GRADE_COLOR[score.grade] }}
          >
            {score.grade}
          </div>
          <div>
            <p className="text-3xl font-bold">{score.overall} / 100</p>
            <p className="text-sm text-[#6b7280]">Bismuth 9-pillar SEO audit</p>
          </div>
          <Link
            href="/dashboard/export"
            className="ml-auto px-4 py-2 bg-[#1a1a2e] text-white text-sm rounded-lg font-semibold hover:bg-black"
          >
            Export →
          </Link>
        </div>
        <div className="space-y-2">
          {score.pillars.map((p) => (
            <div key={p.id} className="flex items-center gap-3 text-sm">
              <div className="w-32 shrink-0 font-medium">{p.label}</div>
              <div className="flex-1 bg-[#f1f1f1] h-2 rounded overflow-hidden">
                <div
                  className="h-full bg-[#FC5757]"
                  style={{ width: `${(p.score / 5) * 100}%` }}
                />
              </div>
              <div className="w-10 text-right font-mono text-xs">
                {p.score}/5{p.manual ? "*" : ""}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-[#9ca3af] mt-3">
          * Manual-check pillars — cannot be verified from the public scrape.
        </p>
      </div>

      <details className="bg-white rounded-2xl p-6 border border-[#e5e7eb]">
        <summary className="cursor-pointer font-semibold">Recommendations per pillar</summary>
        <div className="mt-4 space-y-4">
          {score.pillars.map((p) => (
            <div key={p.id} className="text-sm">
              <p className="font-semibold">
                {p.label} <span className="text-[#6b7280] font-normal">— {p.score}/5</span>
              </p>
              <p className="text-[#6b7280] text-xs italic">{p.signal}</p>
              <p className="mt-1">{p.recommendation}</p>
            </div>
          ))}
        </div>
      </details>

      <div className="bg-white rounded-2xl p-6 border border-[#e5e7eb]">
        <h2 className="font-semibold mb-3">Profile</h2>
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <dt className="text-[#6b7280]">Name</dt>
          <dd>{profile.name ?? "—"}</dd>
          <dt className="text-[#6b7280]">Headline</dt>
          <dd>{profile.headline ?? "—"}</dd>
          <dt className="text-[#6b7280]">Rate</dt>
          <dd>{profile.dailyRate ? `${profile.dailyRate} €/day` : "—"}</dd>
          <dt className="text-[#6b7280]">Skills</dt>
          <dd>{profile.skills?.length ?? 0} listed</dd>
          <dt className="text-[#6b7280]">Last sync</dt>
          <dd>{new Date(profile.scrapedAt).toLocaleString()}</dd>
        </dl>
      </div>

      {stats ? (
        <div className="bg-white rounded-2xl p-6 border border-[#e5e7eb]">
          <h2 className="font-semibold mb-3">Stats (last 30 days)</h2>
          <dl className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <dt className="text-[#6b7280]">Views</dt>
              <dd className="text-xl font-semibold">{stats.views30d ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-[#6b7280]">CTR</dt>
              <dd className="text-xl font-semibold">
                {stats.ctr30d != null ? `${(stats.ctr30d * 100).toFixed(1)}%` : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-[#6b7280]">Conversion</dt>
              <dd className="text-xl font-semibold">
                {stats.conversion30d != null ? `${(stats.conversion30d * 100).toFixed(1)}%` : "—"}
              </dd>
            </div>
          </dl>
        </div>
      ) : null}
    </div>
  );
}
