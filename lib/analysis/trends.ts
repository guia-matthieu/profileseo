export function computeCTR(appearances: number, views: number): number {
  if (appearances === 0) return 0;
  return (views / appearances) * 100;
}

export function computeDelta(
  current: number,
  previous: number
): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

type DailyRow = {
  date: string;
  searchHits: number;
  profileViews: number;
};

export function computeSparklineData(
  daily: DailyRow[],
  metric: "searchHits" | "profileViews"
): { weekStart: string; value: number }[] {
  if (daily.length === 0) return [];

  const sorted = [...daily].sort((a, b) => a.date.localeCompare(b.date));
  const weeks: Map<string, number> = new Map();

  for (const row of sorted) {
    const d = new Date(row.date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    const weekKey = monday.toISOString().split("T")[0];

    weeks.set(weekKey, (weeks.get(weekKey) ?? 0) + row[metric]);
  }

  return Array.from(weeks.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([weekStart, value]) => ({ weekStart, value }));
}
