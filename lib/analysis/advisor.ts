import type { Signal } from "./signals";
import type { KeywordMomentum } from "./momentum";

export type ProfileRecommendation = {
  field: "titre" | "description" | "competences" | "experiences" | "portfolio";
  action: string;
  priority: "high" | "medium" | "low";
  rationale: string;
  keywords: string[];
};

type ProfileContext = {
  headline?: string;
  bio?: string;
  skills?: string[];
} | null;

function normalize(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function textContains(text: string, keyword: string): boolean {
  return normalize(text).includes(normalize(keyword));
}

function skillsContain(skills: string[], keyword: string): boolean {
  const kw = normalize(keyword);
  return skills.some((s) => {
    const ns = normalize(s);
    return ns.includes(kw) || kw.includes(ns);
  });
}

/**
 * Generate actionable profile edit recommendations by cross-referencing
 * keyword signals, momentum trends, and current profile state.
 */
export function generateRecommendations(
  signals: Signal[],
  momentum: KeywordMomentum[],
  profile: ProfileContext
): ProfileRecommendation[] {
  const recos: ProfileRecommendation[] = [];
  const headline = profile?.headline ?? "";
  const bio = profile?.bio ?? "";
  const skills = profile?.skills ?? [];

  const signalMap = new Map<string, Signal[]>();
  for (const s of signals) {
    const arr = signalMap.get(s.term) ?? [];
    arr.push(s);
    signalMap.set(s.term, arr);
  }

  for (const kw of momentum) {
    const kwSignals = signalMap.get(kw.term) ?? [];
    const isStrong = kwSignals.some((s) => s.type === "strong");
    const isHiddenGem = kwSignals.some((s) => s.type === "hidden_gem");
    const isEmerging = kwSignals.some((s) => s.type === "emerging");
    const isAccelerating = kw.hitsTrend === "accelerating";
    // Skip very low volume keywords — only monitor
    if (kw.currentHits < 3 && !isEmerging) {
      continue;
    }

    // For emerging signals: low-priority monitor recommendation
    if (isEmerging && kw.currentHits <= 5) {
      recos.push({
        field: "competences",
        action: `Surveiller "${kw.term}" — signal faible en progression`,
        priority: "low",
        rationale: `${kw.currentHits} app/sem, pos #${kw.currentPosition}, tendance ${kw.positionTrend}. Volume trop faible pour agir, mais à surveiller.`,
        keywords: [kw.term],
      });
      continue;
    }

    // --- Title recommendations ---
    // Accelerating + high volume + NOT in title → recommend title edit
    if (
      (isAccelerating || isHiddenGem) &&
      kw.currentHits >= 10 &&
      !textContains(headline, kw.term)
    ) {
      recos.push({
        field: "titre",
        action: `Ajouter "${kw.term}" au titre du profil`,
        priority: "high",
        rationale: `${kw.currentHits} app/sem, pos #${kw.currentPosition}, tendance ${kw.hitsTrend}. Ce keyword monte — le titre est le premier facteur de ranking Malt.`,
        keywords: [kw.term],
      });
    }

    // --- Skills recommendations ---
    // Keyword with decent volume + NOT in skills
    if (kw.currentHits >= 5 && !skillsContain(skills, kw.term)) {
      recos.push({
        field: "competences",
        action: `Ajouter "${kw.term}" comme compétence`,
        priority: kw.currentHits >= 10 ? "medium" : "low",
        rationale: `${kw.currentHits} app/sem, pos #${kw.currentPosition}. Ce keyword génère du trafic mais n'est pas dans vos compétences Malt.`,
        keywords: [kw.term],
      });
    }

    // --- Description recommendations ---
    // Hidden gem or accelerating + NOT mentioned in bio
    if (
      (isHiddenGem || (isAccelerating && kw.currentHits >= 10)) &&
      !textContains(bio, kw.term)
    ) {
      recos.push({
        field: "description",
        action: `Mentionner "${kw.term}" dans votre descriptif avec un cas concret`,
        priority: isHiddenGem ? "medium" : "low",
        rationale: `${kw.currentHits} app/sem en pos #${kw.currentPosition}. Malt indexe le descriptif — une mention contextualisée renforce le signal.`,
        keywords: [kw.term],
      });
    }

    // --- Portfolio recommendations ---
    // Strong keyword with high volume → reinforce with portfolio/case study
    if (isStrong && kw.currentHits >= 20) {
      recos.push({
        field: "portfolio",
        action: `Ajouter un portfolio illustrant "${kw.term}"`,
        priority: "medium",
        rationale: `#${kw.currentPosition} stable avec ${kw.currentHits} app/sem. Un portfolio renforce la position dominante et augmente la conversion vue → contact.`,
        keywords: [kw.term],
      });
    }
  }

  // Sort by priority (high → medium → low)
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  recos.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return recos;
}
