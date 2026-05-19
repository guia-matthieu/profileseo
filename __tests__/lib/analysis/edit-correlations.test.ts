import { describe, it, expect } from "vitest";
import { computeEditCorrelations } from "@/lib/analysis/edit-correlations";

function daysAgo(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

describe("computeEditCorrelations — too-early gate", () => {
  it("flags edits younger than 7 days as tooEarly with empty deltas", () => {
    const result = computeEditCorrelations(
      [
        {
          fieldChanged: "title",
          descriptionText: "Ajout 'Formateur'",
          loggedAt: daysAgo(2),
        },
      ],
      // 3 snapshots so the function doesn't bail on the early-return
      [
        {
          capturedAt: daysAgo(20),
          keywords: [{ term: "x", nbHits: 10, averagePosition: 5 }],
        },
        {
          capturedAt: daysAgo(10),
          keywords: [{ term: "x", nbHits: 12, averagePosition: 5 }],
        },
        {
          capturedAt: daysAgo(1),
          keywords: [{ term: "x", nbHits: 14, averagePosition: 4 }],
        },
      ],
      []
    );

    expect(result).toHaveLength(1);
    expect(result[0].tooEarly).toBe(true);
    expect(result[0].daysSinceEdit).toBeLessThan(7);
    expect(result[0].ctrDelta).toBe(0);
    expect(result[0].keywordMovements).toEqual([]);
    expect(result[0].impact).toBe("insufficient_data");
  });

  it("computes correlations normally for edits older than 7 days", () => {
    const result = computeEditCorrelations(
      [
        {
          fieldChanged: "title",
          descriptionText: "Ajout 'Formateur'",
          loggedAt: daysAgo(21),
        },
      ],
      [
        {
          capturedAt: daysAgo(28),
          keywords: [{ term: "formateur ia", nbHits: 10, averagePosition: 12 }],
        },
        {
          capturedAt: daysAgo(14),
          keywords: [{ term: "formateur ia", nbHits: 18, averagePosition: 8 }],
        },
        {
          capturedAt: daysAgo(7),
          keywords: [{ term: "formateur ia", nbHits: 22, averagePosition: 6 }],
        },
      ],
      [
        {
          capturedAt: daysAgo(28),
          searchAppearances: 400,
          profileViews: 30,
        },
        {
          capturedAt: daysAgo(14),
          searchAppearances: 420,
          profileViews: 50,
        },
        {
          capturedAt: daysAgo(7),
          searchAppearances: 410,
          profileViews: 55,
        },
      ]
    );

    expect(result).toHaveLength(1);
    expect(result[0].tooEarly).toBe(false);
    expect(result[0].daysSinceEdit).toBeGreaterThanOrEqual(7);
  });
});
