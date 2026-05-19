import { describe, it, expect } from "vitest";
import { toMarkdown, toCSV, toJSON } from "@/lib/client/export";
import { scoreProfile } from "@/lib/scoring/audit";
import type { StoredProfile, StoredStats } from "@/lib/client/storage";

const profile: StoredProfile = {
  scrapedAt: "2026-05-18T10:00:00Z",
  name: "Jane Doe",
  headline: "Développeuse Next.js + Tailwind — SaaS B2B",
  bio: "Pure CSS — minimal padding.",
  dailyRate: "650",
  location: "Paris",
  skills: ["TypeScript", "Next.js", "Tailwind"],
};

const stats: StoredStats = {
  scrapedAt: "2026-05-18T10:00:00Z",
  views30d: 79,
  ctr30d: 0.147,
  conversion30d: 0.05,
  keywords: [
    { term: "developpeur next.js", position: 12, impressions: 320 },
    { term: "freelance react", position: 8, impressions: 210 },
  ],
};

describe("toMarkdown", () => {
  it("produces a heading with the freelancer name", () => {
    const md = toMarkdown(profile, scoreProfile(profile), stats);
    expect(md).toMatch(/^# Malt Profile — Jane Doe/);
  });

  it("includes the overall score line", () => {
    const md = toMarkdown(profile, scoreProfile(profile), stats);
    expect(md).toMatch(/Overall: \d+\/100/);
  });

  it("includes the LLM rewrite prompt", () => {
    const md = toMarkdown(profile, scoreProfile(profile), stats);
    expect(md).toMatch(/paste this whole document/i);
  });

  it("renders keywords as a GFM table", () => {
    const md = toMarkdown(profile, scoreProfile(profile), stats);
    expect(md).toMatch(/\| developpeur next\.js \| 12 \| 320 \|/);
  });
});

describe("toCSV", () => {
  it("escapes values that contain commas, quotes, or newlines", () => {
    const trickyProfile: StoredProfile = {
      ...profile,
      headline: "Next.js, Tailwind, and TypeScript",
      bio: 'She said "hello" then left.\nA second line.',
    };
    const csv = toCSV(trickyProfile, scoreProfile(trickyProfile), null);
    expect(csv).toMatch(/headline,"Next\.js, Tailwind, and TypeScript"/);
    expect(csv).toMatch(/""hello""/);
  });

  it("leaves simple values unquoted", () => {
    const csv = toCSV(profile, scoreProfile(profile), stats);
    expect(csv).toMatch(/^name,Jane Doe$/m);
  });

  it("includes section headers as comments", () => {
    const csv = toCSV(profile, scoreProfile(profile), stats);
    expect(csv).toMatch(/^# Profile$/m);
    expect(csv).toMatch(/^# Skills$/m);
    expect(csv).toMatch(/^# 9-Pillar SEO Score$/m);
  });
});

describe("toJSON", () => {
  it("produces valid JSON with meta block", () => {
    const json = toJSON(profile, scoreProfile(profile), stats);
    const parsed = JSON.parse(json);
    expect(parsed.meta.exportedBy).toBe("ProfileSEO");
    expect(parsed.profile.name).toBe("Jane Doe");
    expect(parsed.score.pillars).toHaveLength(9);
  });
});
