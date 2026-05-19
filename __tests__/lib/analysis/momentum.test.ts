import { describe, it, expect } from "vitest";
import {
  computeMomentum,
  type KeywordMomentum,
  type SnapshotKeywords,
} from "@/lib/analysis/momentum";

describe("computeMomentum", () => {
  it("detects accelerating hits (10→25→45)", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "formation ia", nbHits: 45, averagePosition: 9 }],
      [{ term: "formation ia", nbHits: 25, averagePosition: 10 }],
      [{ term: "formation ia", nbHits: 10, averagePosition: 12 }],
    ];

    const result = computeMomentum(snapshots);
    const kw = result.find((m) => m.term === "formation ia");

    expect(kw).toBeDefined();
    expect(kw!.hitsTrend).toBe("accelerating");
    expect(kw!.positionTrend).toBe("improving");
    expect(kw!.weeksTracked).toBe(3);
  });

  it("detects decelerating hits (40→35→20)", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "claude code", nbHits: 20, averagePosition: 16 }],
      [{ term: "claude code", nbHits: 35, averagePosition: 14 }],
      [{ term: "claude code", nbHits: 40, averagePosition: 12 }],
    ];

    const result = computeMomentum(snapshots);
    const kw = result.find((m) => m.term === "claude code");

    expect(kw).toBeDefined();
    expect(kw!.hitsTrend).toBe("decelerating");
    expect(kw!.positionTrend).toBe("degrading");
  });

  it("detects stable keyword (no significant change)", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "consultant stratégie", nbHits: 58, averagePosition: 1 }],
      [{ term: "consultant stratégie", nbHits: 55, averagePosition: 1 }],
      [{ term: "consultant stratégie", nbHits: 52, averagePosition: 1 }],
    ];

    const result = computeMomentum(snapshots);
    const kw = result.find((m) => m.term === "consultant stratégie");

    expect(kw).toBeDefined();
    expect(kw!.hitsTrend).toBe("stable");
    expect(kw!.positionTrend).toBe("stable");
  });

  it("detects new keyword (only in latest)", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "comex", nbHits: 4, averagePosition: 13 }],
      [],
      [],
    ];

    const result = computeMomentum(snapshots);
    const kw = result.find((m) => m.term === "comex");

    expect(kw).toBeDefined();
    expect(kw!.hitsTrend).toBe("new");
    expect(kw!.positionTrend).toBe("new");
    expect(kw!.weeksTracked).toBe(1);
  });

  it("works with only 2 snapshots", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "marketing", nbHits: 40, averagePosition: 5 }],
      [{ term: "marketing", nbHits: 8, averagePosition: 7 }],
    ];

    const result = computeMomentum(snapshots);
    const kw = result.find((m) => m.term === "marketing");

    expect(kw).toBeDefined();
    expect(kw!.hitsTrend).toBe("accelerating");
    expect(kw!.weeksTracked).toBe(2);
  });

  it("returns only keywords from current snapshot", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "active", nbHits: 10, averagePosition: 3 }],
      [
        { term: "active", nbHits: 8, averagePosition: 4 },
        { term: "disappeared", nbHits: 15, averagePosition: 2 },
      ],
    ];

    const result = computeMomentum(snapshots);
    expect(result.some((m) => m.term === "disappeared")).toBe(false);
    expect(result.some((m) => m.term === "active")).toBe(true);
  });

  it("handles position improving (12→8→5)", () => {
    const snapshots: SnapshotKeywords[] = [
      [{ term: "formateur ia", nbHits: 40, averagePosition: 5 }],
      [{ term: "formateur ia", nbHits: 32, averagePosition: 8 }],
      [{ term: "formateur ia", nbHits: 28, averagePosition: 12 }],
    ];

    const result = computeMomentum(snapshots);
    const kw = result.find((m) => m.term === "formateur ia");

    expect(kw).toBeDefined();
    expect(kw!.positionTrend).toBe("improving");
    expect(kw!.positionVelocity).toBeLessThan(0); // negative = position number decreasing = improving
  });

  it("returns empty array for empty input", () => {
    expect(computeMomentum([])).toEqual([]);
    expect(computeMomentum([[]])).toEqual([]);
  });
});
