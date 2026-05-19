/**
 * Compute rich context from dailyHistory for briefing depth.
 * Separates exogenous (appearances = algo/market) from endogenous (CTR = profile quality).
 */

type DailyRow = {
  date: string;
  searchHits: number;
  profileViews: number;
};

export type DailyContext = {
  // Rolling averages (last 4 weeks vs previous 4 weeks)
  rolling4w: {
    avgDailyHits: number;
    avgDailyViews: number;
    avgCTR: number;
  };
  previous4w: {
    avgDailyHits: number;
    avgDailyViews: number;
    avgCTR: number;
  };
  // Deltas
  hitsDelta: number; // % change in appearances (exogenous)
  viewsDelta: number; // % change in views
  ctrDelta: number; // % change in CTR (endogenous signal)
  // Dilution detection
  isDiluted: boolean; // hits growing faster than views = dilution
  dilutionRatio: number; // hitsDelta - viewsDelta (positive = dilution)
  // Weekly aggregates (last 12 weeks for sparkline)
  weeklyAggregates: {
    weekStart: string;
    totalHits: number;
    totalViews: number;
    ctr: number;
  }[];
  // Total history span
  daysTracked: number;
  oldestDate: string;
  newestDate: string;
};

function getMonday(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(d);
  monday.setDate(diff);
  return monday.toISOString().split("T")[0];
}

export function computeDailyContext(daily: DailyRow[]): DailyContext | null {
  if (daily.length < 14) return null; // need at least 2 weeks

  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const newest = sorted[sorted.length - 1].date;
  const oldest = sorted[0].date;

  // Split into last 28 days and previous 28 days
  const newestDate = new Date(newest);
  const cutoff4w = new Date(newestDate);
  cutoff4w.setDate(cutoff4w.getDate() - 28);
  const cutoff8w = new Date(newestDate);
  cutoff8w.setDate(cutoff8w.getDate() - 56);

  const last4w = sorted.filter(
    (r) => r.date > cutoff4w.toISOString().split("T")[0]
  );
  const prev4w = sorted.filter(
    (r) =>
      r.date > cutoff8w.toISOString().split("T")[0] &&
      r.date <= cutoff4w.toISOString().split("T")[0]
  );

  const avg = (rows: DailyRow[], field: "searchHits" | "profileViews") =>
    rows.length > 0
      ? rows.reduce((sum, r) => sum + r[field], 0) / rows.length
      : 0;

  const avgCTR = (rows: DailyRow[]) => {
    const totalHits = rows.reduce((sum, r) => sum + r.searchHits, 0);
    const totalViews = rows.reduce((sum, r) => sum + r.profileViews, 0);
    return totalHits > 0 ? (totalViews / totalHits) * 100 : 0;
  };

  const rolling4w = {
    avgDailyHits: avg(last4w, "searchHits"),
    avgDailyViews: avg(last4w, "profileViews"),
    avgCTR: avgCTR(last4w),
  };

  const previous4w = {
    avgDailyHits: avg(prev4w, "searchHits"),
    avgDailyViews: avg(prev4w, "profileViews"),
    avgCTR: avgCTR(prev4w),
  };

  const delta = (current: number, prev: number) =>
    prev > 0 ? ((current - prev) / prev) * 100 : 0;

  const hitsDelta = delta(rolling4w.avgDailyHits, previous4w.avgDailyHits);
  const viewsDelta = delta(rolling4w.avgDailyViews, previous4w.avgDailyViews);
  const ctrDelta = delta(rolling4w.avgCTR, previous4w.avgCTR);

  // Dilution: appearances growing faster than views
  const dilutionRatio = hitsDelta - viewsDelta;
  const isDiluted = hitsDelta > 10 && dilutionRatio > 15;

  // Weekly aggregates
  const weekMap = new Map<
    string,
    { hits: number; views: number }
  >();
  for (const row of sorted) {
    const weekStart = getMonday(row.date);
    const existing = weekMap.get(weekStart) ?? { hits: 0, views: 0 };
    existing.hits += row.searchHits;
    existing.views += row.profileViews;
    weekMap.set(weekStart, existing);
  }

  const weeklyAggregates = Array.from(weekMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, { hits, views }]) => ({
      weekStart,
      totalHits: hits,
      totalViews: views,
      ctr: hits > 0 ? (views / hits) * 100 : 0,
    }));

  return {
    rolling4w,
    previous4w,
    hitsDelta,
    viewsDelta,
    ctrDelta,
    isDiluted,
    dilutionRatio,
    weeklyAggregates,
    daysTracked: sorted.length,
    oldestDate: oldest,
    newestDate: newest,
  };
}
