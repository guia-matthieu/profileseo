import { describe, it, expect } from "vitest";
import {
  generateRecommendations,
  type ProfileRecommendation,
} from "@/lib/analysis/advisor";
import type { Signal } from "@/lib/analysis/signals";
import type { KeywordMomentum } from "@/lib/analysis/momentum";

const baseProfile = {
  headline: "Consultant Stratégie Marketing & IA",
  bio: "Je construis des systèmes IA pour PME et ETI. +300 professionnels formés.",
  skills: ["stratégie marketing", "intelligence artificielle", "consulting"],
};

describe("generateRecommendations", () => {
  it("recommends adding accelerating keyword to title if missing", () => {
    const momentum: KeywordMomentum[] = [
      {
        term: "formation ia",
        currentHits: 40,
        currentPosition: 9,
        hitsTrend: "accelerating",
        positionTrend: "improving",
        hitsVelocity: 0.5,
        positionVelocity: -2,
        weeksTracked: 3,
      },
    ];
    const signals: Signal[] = [
      {
        type: "hidden_gem",
        term: "formation ia",
        reason: "40 hits, pos 9",
        currentPosition: 9,
        currentHits: 40,
      },
    ];

    const recos = generateRecommendations(signals, momentum, baseProfile);
    const titleReco = recos.find(
      (r) => r.field === "titre" && r.keywords.includes("formation ia")
    );

    expect(titleReco).toBeDefined();
    expect(titleReco!.priority).toBe("high");
  });

  it("recommends adding keyword as skill if not in skills", () => {
    const momentum: KeywordMomentum[] = [
      {
        term: "formateur",
        currentHits: 7,
        currentPosition: 4,
        hitsTrend: "stable",
        positionTrend: "stable",
        hitsVelocity: 0,
        positionVelocity: 0,
        weeksTracked: 3,
      },
    ];
    const signals: Signal[] = [];

    const recos = generateRecommendations(signals, momentum, baseProfile);
    const skillReco = recos.find(
      (r) => r.field === "competences" && r.keywords.includes("formateur")
    );

    expect(skillReco).toBeDefined();
  });

  it("does NOT recommend for low-volume keywords", () => {
    const momentum: KeywordMomentum[] = [
      {
        term: "comex",
        currentHits: 1,
        currentPosition: 13,
        hitsTrend: "new",
        positionTrend: "new",
        hitsVelocity: 0,
        positionVelocity: 0,
        weeksTracked: 1,
      },
    ];
    const signals: Signal[] = [];

    const recos = generateRecommendations(signals, momentum, baseProfile);
    const comexRecos = recos.filter((r) => r.keywords.includes("comex"));

    // Should either be empty or low priority "monitor"
    for (const r of comexRecos) {
      expect(r.priority).toBe("low");
    }
  });

  it("generates recommendations without profile data (graceful fallback)", () => {
    const momentum: KeywordMomentum[] = [
      {
        term: "consultant ia",
        currentHits: 24,
        currentPosition: 4,
        hitsTrend: "stable",
        positionTrend: "stable",
        hitsVelocity: 0,
        positionVelocity: 0,
        weeksTracked: 3,
      },
    ];
    const signals: Signal[] = [
      {
        type: "strong",
        term: "consultant ia",
        reason: "stable",
        currentPosition: 4,
        currentHits: 24,
      },
    ];

    const recos = generateRecommendations(signals, momentum, null);

    // Should not crash, may return fewer recommendations
    expect(Array.isArray(recos)).toBe(true);
  });

  it("recommends mentioning hidden_gem keyword in description", () => {
    const momentum: KeywordMomentum[] = [
      {
        term: "automatisation ia",
        currentHits: 12,
        currentPosition: 10,
        hitsTrend: "accelerating",
        positionTrend: "improving",
        hitsVelocity: 0.3,
        positionVelocity: -1.5,
        weeksTracked: 3,
      },
    ];
    const signals: Signal[] = [
      {
        type: "hidden_gem",
        term: "automatisation ia",
        reason: "12 hits, pos 10",
        currentPosition: 10,
        currentHits: 12,
      },
    ];

    const profile = {
      headline: "Consultant Stratégie Marketing & IA",
      bio: "Je construis des systèmes IA pour PME.",
      skills: ["automatisation"],
    };

    const recos = generateRecommendations(signals, momentum, profile);
    const descReco = recos.find(
      (r) =>
        r.field === "description" &&
        r.keywords.includes("automatisation ia")
    );

    expect(descReco).toBeDefined();
  });

  it("recommends portfolio for strong + high-volume keywords", () => {
    const momentum: KeywordMomentum[] = [
      {
        term: "consultant stratégie",
        currentHits: 58,
        currentPosition: 1,
        hitsTrend: "stable",
        positionTrend: "stable",
        hitsVelocity: 0.05,
        positionVelocity: 0,
        weeksTracked: 4,
      },
    ];
    const signals: Signal[] = [
      {
        type: "strong",
        term: "consultant stratégie",
        reason: "#1 stable",
        currentPosition: 1,
        currentHits: 58,
      },
    ];

    const recos = generateRecommendations(signals, momentum, baseProfile);
    const portfolioReco = recos.find(
      (r) =>
        r.field === "portfolio" &&
        r.keywords.includes("consultant stratégie")
    );

    expect(portfolioReco).toBeDefined();
  });
});
