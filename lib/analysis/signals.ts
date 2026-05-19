export type KeywordSnapshot = {
  term: string;
  nbHits: number;
  averagePosition: number;
};

export type Signal = {
  type: "strong" | "opportunity" | "alert" | "emerging" | "hidden_gem";
  term: string;
  reason: string;
  currentPosition: number;
  currentHits: number;
  positionDelta?: number;
};

export function detectSignals(
  current: KeywordSnapshot[],
  previous: KeywordSnapshot[],
  twoWeeksAgo: KeywordSnapshot[]
): Signal[] {
  const signals: Signal[] = [];
  const prevMap = new Map(previous.map((k) => [k.term, k]));
  const twoWeeksMap = new Map(twoWeeksAgo.map((k) => [k.term, k]));

  for (const kw of current) {
    const prev = prevMap.get(kw.term);
    const twoWeeks = twoWeeksMap.get(kw.term);
    let matched = false;

    // Strong: position 1-3 in both current and previous
    if (kw.averagePosition <= 3 && prev && prev.averagePosition <= 3) {
      signals.push({
        type: "strong",
        term: kw.term,
        reason: `#${kw.averagePosition} stable depuis ≥2 semaines`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
      });
      matched = true;
    }

    // Strong: high volume + stable position
    if (
      !matched &&
      kw.nbHits >= 20 &&
      prev &&
      Math.abs(kw.averagePosition - prev.averagePosition) <= 1
    ) {
      signals.push({
        type: "strong",
        term: kw.term,
        reason: `${kw.nbHits} hits, position stable`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
      });
      matched = true;
    }

    // Alert: position declined ≥2 over 2 weeks
    if (twoWeeks && kw.averagePosition - twoWeeks.averagePosition >= 2) {
      signals.push({
        type: "alert",
        term: kw.term,
        reason: `recul #${twoWeeks.averagePosition} → #${kw.averagePosition} en 2 semaines`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
        positionDelta: kw.averagePosition - twoWeeks.averagePosition,
      });
      matched = true;
    }

    // Alert: volume dropped ≥50%
    if (prev && prev.nbHits > 0 && kw.nbHits / prev.nbHits <= 0.5) {
      signals.push({
        type: "alert",
        term: kw.term,
        reason: `volume chuté ${prev.nbHits} → ${kw.nbHits}`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
      });
      matched = true;
    }

    // Opportunity: new keyword (not in previous)
    if (!prev) {
      signals.push({
        type: "opportunity",
        term: kw.term,
        reason: "nouveau keyword",
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
      });
      matched = true;
    }

    // Opportunity: high volume but poor position (only if not already strong)
    if (!matched && kw.nbHits >= 10 && kw.averagePosition > 5) {
      signals.push({
        type: "opportunity",
        term: kw.term,
        reason: `${kw.nbHits} hits mais position #${kw.averagePosition}`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
      });
    }

    // --- New signal types (additive, can co-exist with above) ---

    // Hidden gem: high volume (≥10) + position 6-15 (improvable with profile edits)
    if (kw.nbHits >= 10 && kw.averagePosition >= 6 && kw.averagePosition <= 15) {
      signals.push({
        type: "hidden_gem",
        term: kw.term,
        reason: `${kw.nbHits} hits, position #${kw.averagePosition} — améliorable via édition profil`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
      });
    }

    // Emerging: low volume (1-5) + position improved ≥2 over 2 weeks
    if (
      kw.nbHits >= 1 &&
      kw.nbHits <= 5 &&
      twoWeeks &&
      twoWeeks.averagePosition - kw.averagePosition >= 2
    ) {
      signals.push({
        type: "emerging",
        term: kw.term,
        reason: `signal faible en progression #${twoWeeks.averagePosition} → #${kw.averagePosition}`,
        currentPosition: kw.averagePosition,
        currentHits: kw.nbHits,
        positionDelta: kw.averagePosition - twoWeeks.averagePosition,
      });
    }
  }

  return signals;
}
