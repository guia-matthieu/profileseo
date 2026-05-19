// Deterministic Bismuth 9-pillar scoring. Pure functions, no LLM, no network.
//
// Source framework: Emmanuel Bismuth's "Optimiser son profil Malt" bootcamp.
// Each pillar produces a 0-5 score from observable signals in the scraped
// profile. Pillars that can't be verified from the scrape are flagged
// `manual: true` and scored conservatively (3/5) until the user confirms.

import type { StoredProfile } from "@/lib/client/storage";

export type PillarId =
  | "validated"
  | "name-consistency"
  | "rate"
  | "skills"
  | "categories"
  | "title-seo"
  | "description"
  | "location"
  | "social-proof";

export type PillarScore = {
  id: PillarId;
  label: string;
  score: 0 | 1 | 2 | 3 | 4 | 5;
  maxScore: 5;
  manual: boolean;
  signal: string;
  recommendation: string;
};

export type ProfileScore = {
  overall: number; // 0-100
  grade: "A" | "B" | "C" | "D" | "F";
  pillars: PillarScore[];
  scoredAt: string;
};

const BIG_CITIES = new Set([
  "paris",
  "lyon",
  "marseille",
  "toulouse",
  "nice",
  "nantes",
  "montpellier",
  "strasbourg",
  "bordeaux",
  "lille",
  "rennes",
  "reims",
  "saint-étienne",
  "saint-etienne",
  "le havre",
  "toulon",
  "grenoble",
  "dijon",
  "angers",
  "nîmes",
  "nimes",
  "villeurbanne",
  "brest",
  "le mans",
  "aix-en-provence",
  "clermont-ferrand",
  "tours",
  "amiens",
  "limoges",
  "annecy",
  "perpignan",
  "boulogne-billancourt",
  "metz",
  "besançon",
  "besancon",
  "orléans",
  "orleans",
  "rouen",
  "mulhouse",
  "caen",
  "nancy",
  "saint-denis",
  "argenteuil",
  "montreuil",
]);

const FILLER_WORDS = new Set([
  "bonjour",
  "hello",
  "salut",
  "je",
  "suis",
  "moi",
  "freelance",
  "passionné",
  "passionne",
  "experienced",
  "expert",
  "expérimenté",
  "experimente",
  "expérience",
  "experience",
]);

function scoreValidated(p: StoredProfile): PillarScore {
  const hasResponseRate = !!p.responseRate;
  const score = hasResponseRate ? 4 : 3;
  return {
    id: "validated",
    label: "Validated company + availability",
    score,
    maxScore: 5,
    manual: true,
    signal: hasResponseRate
      ? `Response rate visible (${p.responseRate}) — likely validated`
      : "No response rate detected — verify badges manually",
    recommendation:
      "Verify all 4 green Malt badges (identity, company, references, payment) are active. Update availability weekly — stale availability kills search ranking.",
  };
}

function scoreNameConsistency(p: StoredProfile): PillarScore {
  const hasName = !!p.name && p.name.trim().split(/\s+/).length >= 2;
  const hasPhoto = !!p.image;
  let score: PillarScore["score"] = 0;
  if (hasName) score = (score + 2) as PillarScore["score"];
  if (hasPhoto) score = (score + 3) as PillarScore["score"];
  return {
    id: "name-consistency",
    label: "Full name + visual consistency",
    score,
    maxScore: 5,
    manual: true,
    signal: `${hasName ? "Full name present" : "Missing full name"}; ${hasPhoto ? "Photo present" : "No photo"}`,
    recommendation: hasPhoto
      ? "Verify the Malt photo matches your LinkedIn headshot. Clients cross-reference."
      : "Add a professional headshot. Use the same photo on LinkedIn for brand consistency.",
  };
}

function scoreRate(p: StoredProfile): PillarScore {
  const rateStr = p.dailyRate;
  if (!rateStr) {
    return {
      id: "rate",
      label: "Smart day rate (TJM)",
      score: 1,
      maxScore: 5,
      manual: false,
      signal: "No day rate set",
      recommendation: "Set a TJM. Benchmark to your peer p50 (Malt Insights). Adjust by acquisition phase — lower when you need traction, raise when booked solid.",
    };
  }
  const rate = parseInt(rateStr, 10);
  if (Number.isNaN(rate)) {
    return {
      id: "rate",
      label: "Smart day rate (TJM)",
      score: 2,
      maxScore: 5,
      manual: false,
      signal: `Day rate detected but unparseable: "${rateStr}"`,
      recommendation: "Verify the rate is set as a plain number on Malt.",
    };
  }
  let score: PillarScore["score"] = 5;
  let signal = `Day rate: ${rate} €/day`;
  let rec = "Rate looks plausible. Benchmark against your peer p50 (Malt Insights). Lower it during acquisition, raise it when booked solid.";
  if (rate < 200) {
    score = 2;
    signal += " — below typical floor";
    rec = "Rate is unusually low. Either you're starting out (OK signal during acquisition) or you're under-priced. Check Malt Insights for your peer p50.";
  } else if (rate > 1500) {
    score = 3;
    signal += " — above typical ceiling";
    rec = "Rate is unusually high. Make sure your headline and bio justify it — clients will need a strong reason to consider you over the p50.";
  }
  return { id: "rate", label: "Smart day rate (TJM)", score, maxScore: 5, manual: false, signal, recommendation: rec };
}

function scoreSkills(p: StoredProfile): PillarScore {
  const count = p.skills?.length ?? 0;
  let score: PillarScore["score"];
  let signal = `${count} skills listed`;
  let rec: string;
  if (count === 0) {
    score = 0;
    rec = "Add skills now. Malt cross-references your skills × sectors for search — without skills you're invisible.";
  } else if (count < 5) {
    score = 1;
    rec = "Add more skills. Your first 5 are crucial — they appear in search previews. Aim for 15-30 well-chosen skills.";
  } else if (count < 15) {
    score = 3;
    rec = "Reasonable coverage. Benchmark top freelancers in your niche — they often have 20-30 strategic skills.";
  } else if (count <= 49) {
    score = 5;
    rec = "Skills count is in the sweet spot. Audit the first 5 — those are the ones shown in search previews. Are they the highest-converting search terms?";
  } else {
    score = 3;
    rec = "Too many skills (Malt caps at 49). Trim duplicates and irrelevant tags. Quality > quantity.";
  }
  return { id: "skills", label: "Strategic skills (max 49)", score, maxScore: 5, manual: false, signal, recommendation: rec };
}

function scoreCategories(_p: StoredProfile): PillarScore {
  return {
    id: "categories",
    label: "Categories + target sectors",
    score: 3,
    maxScore: 5,
    manual: true,
    signal: "Cannot be detected from public profile scrape",
    recommendation: "Manually verify: at least 2 categories + 2-3 target sectors (santé, e-commerce, finance...). Malt cross-references skills × sectors — more axes = higher ranking.",
  };
}

function scoreTitleSeo(p: StoredProfile): PillarScore {
  const headline = (p.headline ?? "").trim();
  if (!headline) {
    return {
      id: "title-seo",
      label: "Precise SEO title",
      score: 0,
      maxScore: 5,
      manual: false,
      signal: "Headline is empty",
      recommendation: "Write a headline of 45-120 chars. Use exact client search terms (e.g., 'Développeur Webflow', 'Rédacteur SEO B2B'). No poetry, no ego.",
    };
  }
  const len = headline.length;
  const words = headline.toLowerCase().split(/\s+/);
  const fillerCount = words.filter((w) => FILLER_WORDS.has(w)).length;
  const fillerRatio = words.length > 0 ? fillerCount / words.length : 0;

  let score: PillarScore["score"] = 5;
  let issues: string[] = [];
  if (len < 30) {
    score = 2;
    issues.push("too short");
  } else if (len < 45) {
    score = 3;
    issues.push("could be longer for SEO");
  } else if (len > 120) {
    score = 3;
    issues.push("too long, Malt may truncate");
  }
  if (fillerRatio > 0.3) {
    score = Math.max(1, score - 2) as PillarScore["score"];
    issues.push("too many filler words");
  }
  const signal = `${len} chars, ${words.length} words${issues.length ? " — " + issues.join(", ") : ""}`;
  const rec = issues.length
    ? "Rewrite the headline as a search query a client would type. Aim for 60-100 chars of pure role + specialty keywords (e.g., 'Développeur Next.js + Tailwind — SaaS B2B, 8 ans'). Drop fillers like 'Je suis', 'Passionné par'."
    : "Headline format looks strong. Make sure each word is a search term clients actually use — benchmark the top 5 visible profiles in your niche.";
  return { id: "title-seo", label: "Precise SEO title", score, maxScore: 5, manual: false, signal, recommendation: rec };
}

function scoreDescription(p: StoredProfile): PillarScore {
  const bio = (p.bio ?? "").trim();
  const len = bio.length;
  if (len === 0) {
    return {
      id: "description",
      label: "Client-oriented description",
      score: 0,
      maxScore: 5,
      manual: false,
      signal: "Bio is empty",
      recommendation: "Write a 1500+ character bio. Structure: (a) detailed services with client-search keywords, (b) how you work + a clear CTA.",
    };
  }
  let score: PillarScore["score"];
  let rec: string;
  if (len < 500) {
    score = 1;
    rec = "Bio is way too short for SEO. Target 1500+ chars. Treat your profile as a landing page, not a CV.";
  } else if (len < 1500) {
    score = 3;
    rec = `${len} chars — under the 1500 minimum. Add detail on each service, the kind of client you serve, and how you work. Finish with a CTA.`;
  } else if (len < 3000) {
    score = 5;
    rec = "Bio length is in the sweet spot. Verify: (a) does it use keywords clients actually search? (b) is it segmented by service? (c) does it close with a clear next step?";
  } else {
    score = 4;
    rec = "Bio is very long. Make sure it stays scannable — bullets, sections, headings. Wall-of-text bios convert poorly.";
  }
  return { id: "description", label: "Client-oriented description", score, maxScore: 5, manual: false, signal: `${len} characters`, recommendation: rec };
}

function scoreLocation(p: StoredProfile): PillarScore {
  const loc = (p.location ?? "").trim();
  if (!loc) {
    return {
      id: "location",
      label: "Strategic location",
      score: 1,
      maxScore: 5,
      manual: false,
      signal: "No location set",
      recommendation: "Set a location. Malt favors perceived geographic proximity. Remote-first? Set the nearest big city + indicate télétravail in the bio.",
    };
  }
  const normalized = loc.toLowerCase();
  const isBigCity = Array.from(BIG_CITIES).some((c) => normalized.includes(c));
  if (isBigCity) {
    return {
      id: "location",
      label: "Strategic location",
      score: 5,
      maxScore: 5,
      manual: false,
      signal: `Location: ${loc}`,
      recommendation: "Location is in a top-50 French city. Good for visibility. If you serve clients nationwide, mention télétravail in the bio.",
    };
  }
  return {
    id: "location",
    label: "Strategic location",
    score: 2,
    maxScore: 5,
    manual: false,
    signal: `Location: ${loc} — not in top-50 cities`,
    recommendation: "Small towns kill visibility on Malt. Switch to the biggest city near you (e.g., Lyon, Marseille, Toulouse) and add 'Télétravail' in the bio.",
  };
}

function scoreSocialProof(_p: StoredProfile): PillarScore {
  return {
    id: "social-proof",
    label: "Social proof (portfolio, reviews, stars)",
    score: 3,
    maxScore: 5,
    manual: true,
    signal: "Cannot be detected from public profile scrape",
    recommendation: "Manually verify: portfolio with client logos + project visuals, at least 3 client recommendations, Malt Open stars enabled. Without reviews, you lose opportunities.",
  };
}

const PILLAR_SCORERS = [
  scoreValidated,
  scoreNameConsistency,
  scoreRate,
  scoreSkills,
  scoreCategories,
  scoreTitleSeo,
  scoreDescription,
  scoreLocation,
  scoreSocialProof,
] as const;

export function scoreProfile(profile: StoredProfile): ProfileScore {
  const pillars = PILLAR_SCORERS.map((fn) => fn(profile));
  const totalScore = pillars.reduce((sum, p) => sum + p.score, 0);
  const maxTotal = pillars.length * 5;
  const overall = Math.round((totalScore / maxTotal) * 100);

  let grade: ProfileScore["grade"];
  if (overall >= 85) grade = "A";
  else if (overall >= 70) grade = "B";
  else if (overall >= 55) grade = "C";
  else if (overall >= 40) grade = "D";
  else grade = "F";

  return {
    overall,
    grade,
    pillars,
    scoredAt: new Date().toISOString(),
  };
}
