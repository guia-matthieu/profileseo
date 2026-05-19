"use client";

import { useEffect, useState } from "react";
import { profileStore, type StoredProfile } from "@/lib/client/storage";
import { EmptyState } from "@/components/empty-state";

export default function ProfilePage() {
  const [profile, setProfile] = useState<StoredProfile | null>(null);

  useEffect(() => {
    setProfile(profileStore.read());
  }, []);

  if (!profile) {
    return (
      <EmptyState
        title="No profile data yet"
        description="Install the ProfileSEO extension, then visit your Malt profile page."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">My Profile</h1>

      <div className="bg-white rounded-2xl p-6 border border-[#e5e7eb] space-y-4">
        {profile.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.image}
            alt={profile.name ?? "Profile"}
            className="w-20 h-20 rounded-full object-cover"
          />
        ) : null}
        <h2 className="text-xl font-semibold">{profile.name ?? "—"}</h2>
        {profile.headline ? <p className="text-[#6b7280]">{profile.headline}</p> : null}

        <dl className="grid grid-cols-2 gap-3 text-sm pt-3 border-t border-[#f1f1f1]">
          <dt className="text-[#6b7280]">Daily rate</dt>
          <dd>{profile.dailyRate ? `${profile.dailyRate} €/day` : "—"}</dd>
          <dt className="text-[#6b7280]">Location</dt>
          <dd>{profile.location ?? "—"}</dd>
          <dt className="text-[#6b7280]">Experience</dt>
          <dd>{profile.experience ?? "—"}</dd>
          <dt className="text-[#6b7280]">Response rate</dt>
          <dd>{profile.responseRate ?? "—"}</dd>
          <dt className="text-[#6b7280]">Response time</dt>
          <dd>{profile.responseTime ?? "—"}</dd>
        </dl>

        {profile.bio ? (
          <div className="pt-3 border-t border-[#f1f1f1]">
            <h3 className="text-sm font-semibold mb-2">Bio</h3>
            <p className="text-sm text-[#374151] whitespace-pre-wrap">{profile.bio}</p>
          </div>
        ) : null}

        {profile.skills && profile.skills.length > 0 ? (
          <div className="pt-3 border-t border-[#f1f1f1]">
            <h3 className="text-sm font-semibold mb-2">Skills</h3>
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
