import { describe, it, expect } from "vitest";
import {
  detectSignals,
  type KeywordSnapshot,
} from "@/lib/analysis/signals";

const current: KeywordSnapshot[] = [
  { term: "consultant stratégie", nbHits: 63, averagePosition: 1 },
  { term: "formateur ia", nbHits: 45, averagePosition: 9 },
  { term: "seo geo", nbHits: 2, averagePosition: 17 },
];

const previous: KeywordSnapshot[] = [
  { term: "consultant stratégie", nbHits: 60, averagePosition: 1 },
  { term: "formateur ia", nbHits: 50, averagePosition: 7 },
];

const twoWeeksAgo: KeywordSnapshot[] = [
  { term: "consultant stratégie", nbHits: 55, averagePosition: 1 },
  { term: "formateur ia", nbHits: 48, averagePosition: 6 },
];

describe("detectSignals", () => {
  it("detects strong signals (defend)", () => {
    const signals = detectSignals(current, previous, twoWeeksAgo);
    const strong = signals.filter((s) => s.type === "strong");
    expect(strong.some((s) => s.term === "consultant stratégie")).toBe(true);
  });

  it("detects weak signals — position decline", () => {
    const signals = detectSignals(current, previous, twoWeeksAgo);
    const alerts = signals.filter((s) => s.type === "alert");
    expect(alerts.some((s) => s.term === "formateur ia")).toBe(true);
  });

  it("detects new keywords as opportunities", () => {
    const signals = detectSignals(current, previous, twoWeeksAgo);
    const opportunities = signals.filter((s) => s.type === "opportunity");
    expect(opportunities.some((s) => s.term === "seo geo")).toBe(true);
  });
});
