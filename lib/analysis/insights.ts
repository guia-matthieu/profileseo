import type { KeywordSnapshot } from "./signals";

export type InsightFamily = "momentum" | "drop" | "emerging";

export type Insight = {
  family: InsightFamily;
  term: string;
  headline: string;
  action: string;
  currentPosition: number;
  currentHits: number;
};

export type WeeklyKeywords = {
  // Week 0 = most recent, 1 = previous, 2 = two weeks ago, …
  keywords: KeywordSnapshot[];
};

// Tunable thresholds
const MIN_HITS_DROP = 5;
const MIN_DROP_PLACES = 2;
const MIN_MOMENTUM_PLACES = 2;
const MOMENTUM_WINDOW = 3; // weeks back to look for momentum
const EMERGING_WINDOW = 2; // keyword absent in last N weeks

export function computeTopInsights(weeks: WeeklyKeywords[]): Insight[] {
  if (weeks.length < 2) return [];

  const insights: Insight[] = [];

  const momentum = findMomentum(weeks);
  if (momentum) insights.push(momentum);

  const drop = findDrop(weeks);
  if (drop) insights.push(drop);

  const emerging = findEmerging(weeks);
  if (emerging) insights.push(emerging);

  return insights;
}

function findMomentum(weeks: WeeklyKeywords[]): Insight | null {
  const current = weeks[0];
  const oldest =
    weeks[Math.min(MOMENTUM_WINDOW, weeks.length - 1)] ?? weeks[weeks.length - 1];
  if (!oldest || oldest === current) return null;

  const oldestMap = new Map(oldest.keywords.map((k) => [k.term, k]));
  let best: { kw: KeywordSnapshot; from: number; places: number } | null = null;

  for (const kw of current.keywords) {
    const was = oldestMap.get(kw.term);
    if (!was) continue;
    const places = was.averagePosition - kw.averagePosition;
    if (places < MIN_MOMENTUM_PLACES) continue;
    // Prefer keywords now in top 10 — momentum matters more there
    if (kw.averagePosition > 15) continue;
    if (!best || places > best.places) {
      best = { kw: kw, from: was.averagePosition, places };
    }
  }

  if (!best) return null;

  const weeksSpan = Math.min(MOMENTUM_WINDOW, weeks.length - 1);
  return {
    family: "momentum",
    term: best.kw.term,
    headline: `pos ${best.from} → ${best.kw.averagePosition} en ${weeksSpan} sem.`,
    action: momentumAction(best.kw.averagePosition),
    currentPosition: best.kw.averagePosition,
    currentHits: best.kw.nbHits,
  };
}

function findDrop(weeks: WeeklyKeywords[]): Insight | null {
  const current = weeks[0];
  const reference = weeks[2] ?? weeks[1];
  if (!reference) return null;

  const refMap = new Map(reference.keywords.map((k) => [k.term, k]));
  let worst: { kw: KeywordSnapshot; from: number; places: number } | null = null;

  for (const kw of current.keywords) {
    if (kw.nbHits < MIN_HITS_DROP) continue;
    const was = refMap.get(kw.term);
    if (!was) continue;
    const places = kw.averagePosition - was.averagePosition;
    if (places < MIN_DROP_PLACES) continue;
    if (!worst || places > worst.places) {
      worst = { kw, from: was.averagePosition, places };
    }
  }

  if (!worst) return null;

  const weeksBack = weeks[2] ? 2 : 1;
  return {
    family: "drop",
    term: worst.kw.term,
    headline: `pos ${worst.from} → ${worst.kw.averagePosition} (-${worst.places} places en ${weeksBack} sem.)`,
    action: dropAction(worst.places),
    currentPosition: worst.kw.averagePosition,
    currentHits: worst.kw.nbHits,
  };
}

function findEmerging(weeks: WeeklyKeywords[]): Insight | null {
  const current = weeks[0];
  const priorWindow = weeks.slice(1, 1 + EMERGING_WINDOW);
  if (priorWindow.length === 0) return null;

  const seen = new Set<string>();
  for (const w of priorWindow) {
    for (const k of w.keywords) seen.add(k.term);
  }

  const candidates = current.keywords
    .filter((k) => !seen.has(k.term))
    .sort((a, b) => b.nbHits - a.nbHits);

  const top = candidates[0];
  if (!top || top.nbHits < 3) return null;

  return {
    family: "emerging",
    term: top.term,
    headline: `nouveau — ${top.nbHits} apparitions, pos ${top.averagePosition}`,
    action: emergingAction(top.averagePosition, top.nbHits),
    currentPosition: top.averagePosition,
    currentHits: top.nbHits,
  };
}

function momentumAction(pos: number): string {
  if (pos <= 3) return "Sécurisez la place : demandez un avis client cette semaine.";
  if (pos <= 10) return "Consolidez : renforcez ce mot-clé dans votre titre ou vos tags.";
  return "Poussez dans le top 10 : ajoutez-le à votre titre de profil.";
}

function dropAction(places: number): string {
  if (places >= 5)
    return "Recul net — un concurrent a probablement ajouté ce mot-clé. Renforcez la section correspondante de votre profil.";
  return "Vérifiez si vous avez modifié votre profil récemment sur ce thème.";
}

function emergingAction(pos: number, hits: number): string {
  if (hits >= 10 && pos > 10)
    return "Demande réelle détectée. Ajoutez-le à votre titre pour viser le top 10.";
  if (pos <= 5)
    return "Excellent départ. Ajoutez-le aux tags pour verrouiller la position.";
  return "Surveillez : si le volume persiste la semaine prochaine, ajoutez-le aux tags.";
}
