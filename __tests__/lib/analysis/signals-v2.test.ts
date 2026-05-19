import { describe, it, expect } from "vitest";
import { detectSignals, type KeywordSnapshot } from "@/lib/analysis/signals";

describe("detectSignals — emerging + hidden_gem", () => {
  it("detects emerging signal: low volume + position improving over 2 weeks", () => {
    const current: KeywordSnapshot[] = [
      { term: "comex", nbHits: 4, averagePosition: 10 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "comex", nbHits: 3, averagePosition: 12 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [
      { term: "comex", nbHits: 2, averagePosition: 15 },
    ];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    const emerging = signals.filter((s) => s.type === "emerging");

    expect(emerging.length).toBe(1);
    expect(emerging[0].term).toBe("comex");
  });

  it("does NOT flag emerging if position is not improving", () => {
    const current: KeywordSnapshot[] = [
      { term: "comex", nbHits: 3, averagePosition: 15 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "comex", nbHits: 3, averagePosition: 14 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [
      { term: "comex", nbHits: 2, averagePosition: 12 },
    ];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    const emerging = signals.filter((s) => s.type === "emerging");

    expect(emerging.length).toBe(0);
  });

  it("detects hidden_gem: high volume but mediocre position", () => {
    const current: KeywordSnapshot[] = [
      { term: "formateur ia", nbHits: 15, averagePosition: 8 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "formateur ia", nbHits: 14, averagePosition: 9 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [
      { term: "formateur ia", nbHits: 13, averagePosition: 10 },
    ];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    const gems = signals.filter((s) => s.type === "hidden_gem");

    expect(gems.length).toBe(1);
    expect(gems[0].term).toBe("formateur ia");
  });

  it("does NOT flag hidden_gem if already top 5", () => {
    const current: KeywordSnapshot[] = [
      { term: "consultant ia", nbHits: 24, averagePosition: 4 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "consultant ia", nbHits: 25, averagePosition: 3 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [
      { term: "consultant ia", nbHits: 22, averagePosition: 2 },
    ];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    const gems = signals.filter((s) => s.type === "hidden_gem");

    expect(gems.length).toBe(0);
  });

  it("does NOT flag hidden_gem if volume too low", () => {
    const current: KeywordSnapshot[] = [
      { term: "niche", nbHits: 5, averagePosition: 8 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "niche", nbHits: 4, averagePosition: 9 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    const gems = signals.filter((s) => s.type === "hidden_gem");

    expect(gems.length).toBe(0);
  });

  it("existing signal types still work (backward compat)", () => {
    const current: KeywordSnapshot[] = [
      { term: "consultant stratégie", nbHits: 58, averagePosition: 1 },
      { term: "seo geo", nbHits: 2, averagePosition: 17 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "consultant stratégie", nbHits: 55, averagePosition: 1 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [
      { term: "consultant stratégie", nbHits: 52, averagePosition: 1 },
    ];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    expect(signals.some((s) => s.type === "strong")).toBe(true);
    expect(signals.some((s) => s.type === "opportunity")).toBe(true);
  });

  it("a keyword can be both strong AND hidden_gem (multi-signal)", () => {
    // High volume, stable position — strong. But also position 6-15 — hidden gem.
    const current: KeywordSnapshot[] = [
      { term: "marketing", nbHits: 40, averagePosition: 7 },
    ];
    const previous: KeywordSnapshot[] = [
      { term: "marketing", nbHits: 38, averagePosition: 7 },
    ];
    const twoWeeksAgo: KeywordSnapshot[] = [
      { term: "marketing", nbHits: 36, averagePosition: 8 },
    ];

    const signals = detectSignals(current, previous, twoWeeksAgo);
    const types = signals
      .filter((s) => s.term === "marketing")
      .map((s) => s.type);

    // Should have strong (high volume + stable) AND hidden_gem (vol≥10 + pos 6-15)
    expect(types).toContain("strong");
    expect(types).toContain("hidden_gem");
  });
});
