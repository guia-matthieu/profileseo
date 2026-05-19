export function classifyTier(kw: {
  nbHits: number;
  averagePosition: number;
}): "tier1" | "tier2" | "tier3" {
  if (kw.nbHits >= 20 && kw.averagePosition <= 10) return "tier1";
  if (kw.nbHits >= 5 || kw.averagePosition <= 5) return "tier2";
  return "tier3";
}
