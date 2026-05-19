export type KeywordMomentum = {
  term: string;
  currentHits: number;
  currentPosition: number;
  hitsTrend: "accelerating" | "stable" | "decelerating" | "new";
  positionTrend: "improving" | "stable" | "degrading" | "new";
  hitsVelocity: number; // avg weekly change in hits
  positionVelocity: number; // avg weekly change in position (negative = improving)
  weeksTracked: number;
};

type KeywordSnapshot = {
  term: string;
  nbHits: number;
  averagePosition: number;
};

export type SnapshotKeywords = KeywordSnapshot[];

// Thresholds for classifying trends
const HITS_VELOCITY_THRESHOLD = 0.15; // 15% avg weekly change
const POSITION_VELOCITY_THRESHOLD = 1.0; // avg 1 position/week

/**
 * Compute keyword momentum across multiple snapshots.
 * Snapshots are ordered newest-first: [current, previous, twoWeeksAgo, ...]
 */
export function computeMomentum(
  snapshots: SnapshotKeywords[]
): KeywordMomentum[] {
  if (snapshots.length === 0) return [];

  const current = snapshots[0];
  if (current.length === 0) return [];

  const results: KeywordMomentum[] = [];

  for (const kw of current) {
    // Collect this keyword's history across snapshots (newest first)
    const history: { hits: number; position: number }[] = [];

    for (const snap of snapshots) {
      const match = snap.find((s) => s.term === kw.term);
      if (match) {
        history.push({ hits: match.nbHits, position: match.averagePosition });
      } else {
        break; // stop at first gap — no older data
      }
    }

    const weeksTracked = history.length;

    if (weeksTracked === 1) {
      // Only in current snapshot — new keyword
      results.push({
        term: kw.term,
        currentHits: kw.nbHits,
        currentPosition: kw.averagePosition,
        hitsTrend: "new",
        positionTrend: "new",
        hitsVelocity: 0,
        positionVelocity: 0,
        weeksTracked: 1,
      });
      continue;
    }

    // Compute velocity: average delta per week (oldest→newest)
    // history is [newest, ..., oldest], reverse for chronological order
    const chronological = [...history].reverse();

    const hitsDeltas: number[] = [];
    const posDeltas: number[] = [];

    for (let i = 1; i < chronological.length; i++) {
      const prev = chronological[i - 1];
      const curr = chronological[i];

      // Relative change for hits (avoid division by zero)
      const hitsDelta =
        prev.hits > 0 ? (curr.hits - prev.hits) / prev.hits : 0;
      hitsDeltas.push(hitsDelta);

      // Absolute change for position (lower = better)
      const posDelta = curr.position - prev.position;
      posDeltas.push(posDelta);
    }

    const avgHitsVelocity =
      hitsDeltas.reduce((sum, d) => sum + d, 0) / hitsDeltas.length;
    const avgPosVelocity =
      posDeltas.reduce((sum, d) => sum + d, 0) / posDeltas.length;

    const hitsTrend: KeywordMomentum["hitsTrend"] =
      avgHitsVelocity > HITS_VELOCITY_THRESHOLD
        ? "accelerating"
        : avgHitsVelocity < -HITS_VELOCITY_THRESHOLD
          ? "decelerating"
          : "stable";

    // Position: negative velocity = position number decreasing = improving
    const positionTrend: KeywordMomentum["positionTrend"] =
      avgPosVelocity < -POSITION_VELOCITY_THRESHOLD
        ? "improving"
        : avgPosVelocity > POSITION_VELOCITY_THRESHOLD
          ? "degrading"
          : "stable";

    results.push({
      term: kw.term,
      currentHits: kw.nbHits,
      currentPosition: kw.averagePosition,
      hitsTrend,
      positionTrend,
      hitsVelocity: Math.round(avgHitsVelocity * 100) / 100,
      positionVelocity: Math.round(avgPosVelocity * 100) / 100,
      weeksTracked,
    });
  }

  return results;
}
