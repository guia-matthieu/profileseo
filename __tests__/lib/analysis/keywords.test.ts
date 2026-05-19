import { describe, it, expect } from "vitest";
import { classifyTier } from "@/lib/analysis/keywords";

describe("classifyTier", () => {
  it("classifies tier 1: high volume + good position", () => {
    expect(classifyTier({ nbHits: 63, averagePosition: 1 })).toBe("tier1");
  });

  it("classifies tier 2: moderate volume or good position", () => {
    expect(classifyTier({ nbHits: 8, averagePosition: 3 })).toBe("tier2");
    expect(classifyTier({ nbHits: 6, averagePosition: 12 })).toBe("tier2");
  });

  it("classifies tier 3: low volume + bad position", () => {
    expect(classifyTier({ nbHits: 2, averagePosition: 17 })).toBe("tier3");
  });
});
