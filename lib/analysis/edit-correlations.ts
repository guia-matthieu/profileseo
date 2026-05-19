/**
 * Correlate profile edits with keyword movements.
 * Core insight from user #0: edits impact CTR (not appearances),
 * effect takes 1-3 weeks to materialize.
 */

type ProfileChange = {
  fieldChanged: string;
  descriptionText: string;
  loggedAt: string; // ISO date
};

type KeywordSnapshot = {
  capturedAt: string; // ISO date
  keywords: { term: string; nbHits: number; averagePosition: number }[];
};

type StatsSnapshot = {
  capturedAt: string;
  searchAppearances: number;
  profileViews: number;
};

export type EditCorrelation = {
  edit: {
    date: string;
    field: string;
    description: string;
  };
  // True when the edit is younger than MIN_EDIT_AGE_DAYS — the 1-3 week
  // causal window cannot have closed, so any CTR/keyword delta is noise.
  // The prompt still surfaces the edit (the LLM should know it happened)
  // but flags it so the model resists attributing.
  tooEarly: boolean;
  daysSinceEdit: number;
  // CTR impact (1-3 weeks after edit). Both 0 when tooEarly.
  ctrBefore: number; // avg CTR 2 weeks before edit
  ctrAfter: number; // avg CTR 2-3 weeks after edit
  ctrDelta: number; // percentage point change
  // Keyword movements potentially related. Empty when tooEarly.
  keywordMovements: {
    term: string;
    positionBefore: number;
    positionAfter: number;
    positionDelta: number; // negative = improved
    hitsBefore: number;
    hitsAfter: number;
  }[];
  // Verdict
  impact: "positive" | "neutral" | "negative" | "insufficient_data";
  weeksOfData: number;
};

const MIN_EDIT_AGE_DAYS = 7;

export function computeEditCorrelations(
  changes: ProfileChange[],
  keywordSnapshots: KeywordSnapshot[],
  statsSnapshots: StatsSnapshot[]
): EditCorrelation[] {
  if (changes.length === 0 || keywordSnapshots.length < 3) return [];

  const results: EditCorrelation[] = [];

  const now = Date.now();

  for (const change of changes) {
    const editDate = new Date(change.loggedAt);
    const daysSinceEdit = Math.floor(
      (now - editDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceEdit < MIN_EDIT_AGE_DAYS) {
      results.push({
        edit: {
          date: change.loggedAt,
          field: change.fieldChanged,
          description: change.descriptionText,
        },
        tooEarly: true,
        daysSinceEdit,
        ctrBefore: 0,
        ctrAfter: 0,
        ctrDelta: 0,
        keywordMovements: [],
        impact: "insufficient_data",
        weeksOfData: 0,
      });
      continue;
    }

    // Find snapshots before and after the edit
    const snapshotsBefore = keywordSnapshots
      .filter((s) => new Date(s.capturedAt) < editDate)
      .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt));

    const snapshotsAfter = keywordSnapshots
      .filter((s) => {
        const snapDate = new Date(s.capturedAt);
        const daysDiff =
          (snapDate.getTime() - editDate.getTime()) / (1000 * 60 * 60 * 24);
        return daysDiff >= 7 && daysDiff <= 28; // 1-4 weeks after
      })
      .sort((a, b) => a.capturedAt.localeCompare(b.capturedAt));

    // CTR from stats snapshots
    const statsBefore = statsSnapshots
      .filter((s) => new Date(s.capturedAt) < editDate)
      .sort((a, b) => b.capturedAt.localeCompare(a.capturedAt))
      .slice(0, 2);

    const statsAfter = statsSnapshots
      .filter((s) => {
        const snapDate = new Date(s.capturedAt);
        const daysDiff =
          (snapDate.getTime() - editDate.getTime()) / (1000 * 60 * 60 * 24);
        return daysDiff >= 7 && daysDiff <= 28;
      })
      .slice(0, 2);

    const ctr = (ss: StatsSnapshot[]) => {
      if (ss.length === 0) return 0;
      const totalApp = ss.reduce((sum, s) => sum + s.searchAppearances, 0);
      const totalViews = ss.reduce((sum, s) => sum + s.profileViews, 0);
      return totalApp > 0 ? (totalViews / totalApp) * 100 : 0;
    };

    const ctrBefore = ctr(statsBefore);
    const ctrAfter = ctr(statsAfter);
    const ctrDelta = ctrAfter - ctrBefore;

    // Keyword movements
    const keywordMovements: EditCorrelation["keywordMovements"] = [];

    if (snapshotsBefore.length > 0 && snapshotsAfter.length > 0) {
      const beforeKws = snapshotsBefore[0].keywords;
      const afterKws = snapshotsAfter[snapshotsAfter.length - 1]?.keywords ?? [];

      const beforeMap = new Map(beforeKws.map((k) => [k.term, k]));

      for (const afterKw of afterKws) {
        const beforeKw = beforeMap.get(afterKw.term);
        if (!beforeKw) continue;

        const posDelta = afterKw.averagePosition - beforeKw.averagePosition;
        // Only report significant movements (≥2 positions or ≥50% hits change)
        if (
          Math.abs(posDelta) >= 2 ||
          (beforeKw.nbHits > 0 &&
            Math.abs(afterKw.nbHits - beforeKw.nbHits) / beforeKw.nbHits >= 0.5)
        ) {
          keywordMovements.push({
            term: afterKw.term,
            positionBefore: beforeKw.averagePosition,
            positionAfter: afterKw.averagePosition,
            positionDelta: posDelta,
            hitsBefore: beforeKw.nbHits,
            hitsAfter: afterKw.nbHits,
          });
        }
      }
    }

    // Verdict
    let impact: EditCorrelation["impact"] = "insufficient_data";
    const weeksOfData = snapshotsAfter.length;

    if (weeksOfData >= 1) {
      if (ctrDelta > 2) impact = "positive";
      else if (ctrDelta < -2) impact = "negative";
      else impact = "neutral";
    }

    results.push({
      edit: {
        date: change.loggedAt,
        field: change.fieldChanged,
        description: change.descriptionText,
      },
      tooEarly: false,
      daysSinceEdit,
      ctrBefore,
      ctrAfter,
      ctrDelta,
      keywordMovements: keywordMovements
        .sort((a, b) => Math.abs(b.positionDelta) - Math.abs(a.positionDelta))
        .slice(0, 5),
      impact,
      weeksOfData,
    });
  }

  return results;
}
