import { describe, it, expect } from "vitest";
import { scoreProfile } from "@/lib/scoring/bismuth";
import type { StoredProfile } from "@/lib/client/storage";

const baseProfile: StoredProfile = {
  scrapedAt: new Date().toISOString(),
  name: "Jane Doe",
  image: "https://example.com/photo.jpg",
  headline: "Développeuse Next.js + Tailwind — SaaS B2B, 8 ans d'expérience",
  bio: "x".repeat(2000),
  dailyRate: "650",
  location: "Paris",
  skills: Array.from({ length: 20 }, (_, i) => `skill-${i}`),
  responseRate: "98%",
};

describe("scoreProfile", () => {
  it("returns 9 pillar scores", () => {
    const result = scoreProfile(baseProfile);
    expect(result.pillars).toHaveLength(9);
  });

  it("scores a well-filled profile in the A or B range", () => {
    const result = scoreProfile(baseProfile);
    expect(result.overall).toBeGreaterThanOrEqual(70);
    expect(["A", "B"]).toContain(result.grade);
  });

  it("scores an empty profile poorly", () => {
    const empty: StoredProfile = { scrapedAt: new Date().toISOString() };
    const result = scoreProfile(empty);
    expect(result.overall).toBeLessThan(40);
    expect(result.grade).toBe("F");
  });

  it("penalizes missing headline", () => {
    const noHeadline = { ...baseProfile, headline: undefined };
    const result = scoreProfile(noHeadline);
    const title = result.pillars.find((p) => p.id === "title-seo")!;
    expect(title.score).toBe(0);
  });

  it("penalizes a bio shorter than 1500 chars", () => {
    const shortBio = { ...baseProfile, bio: "Short bio." };
    const result = scoreProfile(shortBio);
    const desc = result.pillars.find((p) => p.id === "description")!;
    expect(desc.score).toBeLessThan(5);
  });

  it("rewards Paris/Lyon/etc as strategic location", () => {
    const result = scoreProfile({ ...baseProfile, location: "Lyon" });
    const loc = result.pillars.find((p) => p.id === "location")!;
    expect(loc.score).toBe(5);
  });

  it("penalizes small-town locations", () => {
    const result = scoreProfile({ ...baseProfile, location: "Tarascon-sur-Ariège" });
    const loc = result.pillars.find((p) => p.id === "location")!;
    expect(loc.score).toBeLessThan(4);
  });

  it("penalizes >49 skills as overfilled", () => {
    const tooMany = {
      ...baseProfile,
      skills: Array.from({ length: 60 }, (_, i) => `skill-${i}`),
    };
    const result = scoreProfile(tooMany);
    const skills = result.pillars.find((p) => p.id === "skills")!;
    expect(skills.score).toBeLessThan(5);
  });

  it("flags manual-check pillars correctly", () => {
    const result = scoreProfile(baseProfile);
    const manualPillars = result.pillars.filter((p) => p.manual);
    expect(manualPillars.map((p) => p.id).sort()).toEqual(
      ["categories", "name-consistency", "social-proof", "validated"].sort()
    );
  });
});
