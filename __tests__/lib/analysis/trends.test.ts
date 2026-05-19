import { describe, it, expect } from "vitest";
import {
  computeCTR,
  computeDelta,
  computeSparklineData,
} from "@/lib/analysis/trends";

describe("computeCTR", () => {
  it("calculates CTR from appearances and views", () => {
    expect(computeCTR(487, 48)).toBeCloseTo(9.86, 1);
  });

  it("returns 0 when appearances is 0", () => {
    expect(computeCTR(0, 10)).toBe(0);
  });
});

describe("computeDelta", () => {
  it("calculates percentage change", () => {
    expect(computeDelta(487, 481)).toBeCloseTo(1.25, 1);
  });

  it("returns null when previous is 0", () => {
    expect(computeDelta(100, 0)).toBeNull();
  });
});

describe("computeSparklineData", () => {
  it("returns array of weekly sums from daily data", () => {
    const daily = [
      { date: "2026-03-24", searchHits: 10, profileViews: 2 },
      { date: "2026-03-25", searchHits: 15, profileViews: 3 },
      { date: "2026-03-26", searchHits: 20, profileViews: 5 },
      { date: "2026-03-27", searchHits: 12, profileViews: 1 },
      { date: "2026-03-28", searchHits: 8, profileViews: 4 },
      { date: "2026-03-29", searchHits: 5, profileViews: 2 },
      { date: "2026-03-30", searchHits: 22, profileViews: 6 },
      { date: "2026-03-31", searchHits: 30, profileViews: 8 },
    ];
    const sparkline = computeSparklineData(daily, "searchHits");
    expect(sparkline.length).toBe(2);
    expect(sparkline[0].value).toBe(70); // Tue-Sun (Mar 24-29)
    expect(sparkline[1].value).toBe(52); // Mon-Tue (Mar 30-31)
  });
});
