"use client";

import { useEffect, useState } from "react";
import {
  profileStore,
  editsStore,
  type StoredProfile,
  type StoredEdits,
} from "@/lib/client/storage";
import { EmptyState } from "@/components/empty-state";

export default function EditorPage() {
  const [profile, setProfile] = useState<StoredProfile | null>(null);
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [savedAt, setSavedAt] = useState<string | null>(null);

  useEffect(() => {
    const p = profileStore.read();
    const e = editsStore.read();
    setProfile(p);
    setHeadline(e?.headline ?? p?.headline ?? "");
    setBio(e?.bio ?? p?.bio ?? "");
    setSavedAt(e?.updatedAt ?? null);
  }, []);

  useEffect(() => {
    if (!profile) return;
    const t = setTimeout(() => {
      const updatedAt = new Date().toISOString();
      editsStore.write({
        updatedAt,
        headline,
        bio,
        skills: profile.skills,
      });
      setSavedAt(updatedAt);
    }, 500);
    return () => clearTimeout(t);
  }, [headline, bio, profile]);

  if (!profile) {
    return (
      <EmptyState
        title="Sync your profile first"
        description="Install the extension and visit your Malt profile page, then come back here to edit."
      />
    );
  }

  const copy = (text: string) => {
    if (typeof navigator === "undefined") return;
    navigator.clipboard?.writeText(text);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Profile Editor</h1>
        <a
          href="https://www.malt.fr/dashboard/freelancer/profile"
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-2 bg-[#FC5757] text-white text-sm rounded-lg font-semibold hover:bg-[#e04646] transition-colors"
        >
          Open Malt editor →
        </a>
      </div>

      <p className="text-xs text-[#6b7280]">
        Edits stay in your browser (localStorage). Use the Copy buttons to paste
        into Malt. {savedAt ? `Last saved ${new Date(savedAt).toLocaleTimeString()}.` : ""}
      </p>

      <div className="bg-white rounded-2xl border border-[#e5e7eb] p-6 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold">Headline</label>
            <button
              onClick={() => copy(headline)}
              className="text-xs text-[#7B61FF] hover:underline"
            >
              Copy
            </button>
          </div>
          <input
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full px-3 py-2 border border-[#e5e7eb] rounded-lg text-sm"
            maxLength={120}
          />
          <p className="text-xs text-[#6b7280] mt-1">{headline.length} / 120</p>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-semibold">Bio</label>
            <button
              onClick={() => copy(bio)}
              className="text-xs text-[#7B61FF] hover:underline"
            >
              Copy
            </button>
          </div>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={10}
            className="w-full px-3 py-2 border border-[#e5e7eb] rounded-lg text-sm font-mono"
            maxLength={3000}
          />
          <p className="text-xs text-[#6b7280] mt-1">{bio.length} / 3000</p>
        </div>

        {profile.skills && profile.skills.length > 0 ? (
          <div>
            <label className="text-sm font-semibold block mb-2">
              Skills (read-only — edit on Malt)
            </label>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-1 bg-[#fafafa] border border-[#e5e7eb] rounded text-xs"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
