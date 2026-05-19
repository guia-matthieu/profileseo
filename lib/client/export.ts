// Pure functions that serialize a scored profile to MD / CSV / JSON.
// LLM-ready Markdown is the headline format — paste it into ChatGPT/Claude
// and ask for a rewrite. CSV is for spreadsheets. JSON is for developers.

import type { StoredProfile, StoredStats } from "@/lib/client/storage";
import type { ProfileScore } from "@/lib/scoring/bismuth";

const EXPORT_VERSION = "1.0.0";

function bullet(label: string, value: string | number | undefined | null): string {
  if (value === undefined || value === null || value === "") return "";
  return `- **${label}:** ${value}`;
}

export function toMarkdown(
  profile: StoredProfile,
  score: ProfileScore,
  stats: StoredStats | null
): string {
  const lines: string[] = [];
  lines.push(`# Malt Profile — ${profile.name ?? "Anonymous"}`);
  lines.push("");
  lines.push(`*Exported by ProfileSEO v${EXPORT_VERSION} on ${new Date().toISOString().slice(0, 10)}.*`);
  lines.push("");
  lines.push("## Identity");
  lines.push(bullet("Name", profile.name));
  lines.push(bullet("Headline", profile.headline));
  lines.push(bullet("Day rate", profile.dailyRate ? `${profile.dailyRate} €/day` : undefined));
  lines.push(bullet("Location", profile.location));
  lines.push(bullet("Experience", profile.experience));
  lines.push(bullet("Response rate", profile.responseRate));
  lines.push(bullet("Response time", profile.responseTime));
  lines.push(bullet("Profile URL", profile.url));
  lines.push("");

  if (profile.bio) {
    lines.push("## Bio");
    lines.push("");
    lines.push(profile.bio);
    lines.push("");
  }

  if (profile.skills && profile.skills.length > 0) {
    lines.push("## Skills");
    lines.push("");
    profile.skills.forEach((s) => lines.push(`- ${s}`));
    lines.push("");
  }

  if (stats) {
    lines.push("## Stats (last 30 days)");
    lines.push(bullet("Views", stats.views30d));
    lines.push(bullet("CTR", stats.ctr30d != null ? `${(stats.ctr30d * 100).toFixed(1)}%` : undefined));
    lines.push(bullet("Conversion", stats.conversion30d != null ? `${(stats.conversion30d * 100).toFixed(1)}%` : undefined));
    lines.push("");
    if (stats.keywords && stats.keywords.length > 0) {
      lines.push("### Top keywords");
      lines.push("");
      lines.push("| Term | Position | Impressions |");
      lines.push("|------|----------|-------------|");
      stats.keywords.slice(0, 20).forEach((kw) => {
        lines.push(`| ${kw.term} | ${kw.position ?? "—"} | ${kw.impressions ?? "—"} |`);
      });
      lines.push("");
    }
  }

  lines.push("## Bismuth 9-Pillar Score");
  lines.push("");
  lines.push(`**Overall: ${score.overall}/100 — Grade ${score.grade}**`);
  lines.push("");
  lines.push("| Pillar | Score | Signal |");
  lines.push("|--------|-------|--------|");
  score.pillars.forEach((p) => {
    const manualMark = p.manual ? " *(manual)*" : "";
    lines.push(`| ${p.label}${manualMark} | ${p.score}/5 | ${p.signal} |`);
  });
  lines.push("");
  lines.push("## Recommendations");
  lines.push("");
  score.pillars.forEach((p) => {
    lines.push(`### ${p.label} — ${p.score}/5`);
    lines.push("");
    lines.push(p.recommendation);
    lines.push("");
  });

  lines.push("---");
  lines.push("");
  lines.push("**Next step:** paste this whole document into your favorite LLM and ask:");
  lines.push("> *Rewrite my Malt profile headline and bio to maximize search visibility, using exact French freelance market keywords. Keep my voice. Suggest 3 alternate versions for the headline.*");
  lines.push("");

  return lines.filter((l) => l !== "" || lines.indexOf(l) === 0).join("\n").replace(/\n{3,}/g, "\n\n");
}

function csvEscape(v: unknown): string {
  if (v === undefined || v === null) return "";
  const s = String(v);
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function toCSV(
  profile: StoredProfile,
  score: ProfileScore,
  stats: StoredStats | null
): string {
  const sections: string[] = [];

  sections.push("# Profile");
  sections.push("field,value");
  sections.push(`name,${csvEscape(profile.name)}`);
  sections.push(`headline,${csvEscape(profile.headline)}`);
  sections.push(`daily_rate_eur,${csvEscape(profile.dailyRate)}`);
  sections.push(`location,${csvEscape(profile.location)}`);
  sections.push(`experience,${csvEscape(profile.experience)}`);
  sections.push(`response_rate,${csvEscape(profile.responseRate)}`);
  sections.push(`response_time,${csvEscape(profile.responseTime)}`);
  sections.push(`bio,${csvEscape(profile.bio)}`);
  sections.push(`url,${csvEscape(profile.url)}`);
  sections.push(`scraped_at,${csvEscape(profile.scrapedAt)}`);
  sections.push("");

  if (profile.skills && profile.skills.length > 0) {
    sections.push("# Skills");
    sections.push("position,skill");
    profile.skills.forEach((s, i) => sections.push(`${i + 1},${csvEscape(s)}`));
    sections.push("");
  }

  sections.push("# Bismuth Score");
  sections.push("pillar_id,pillar_label,score,max_score,manual,signal");
  score.pillars.forEach((p) => {
    sections.push(
      [p.id, csvEscape(p.label), p.score, p.maxScore, p.manual, csvEscape(p.signal)].join(",")
    );
  });
  sections.push("");

  sections.push("# Recommendations");
  sections.push("pillar_id,recommendation");
  score.pillars.forEach((p) => {
    sections.push(`${p.id},${csvEscape(p.recommendation)}`);
  });
  sections.push("");

  if (stats) {
    sections.push("# Stats");
    sections.push("metric,value");
    sections.push(`views_30d,${csvEscape(stats.views30d)}`);
    sections.push(`ctr_30d,${csvEscape(stats.ctr30d)}`);
    sections.push(`conversion_30d,${csvEscape(stats.conversion30d)}`);
    sections.push("");
    if (stats.keywords && stats.keywords.length > 0) {
      sections.push("# Keywords");
      sections.push("term,position,impressions");
      stats.keywords.forEach((kw) => {
        sections.push(`${csvEscape(kw.term)},${csvEscape(kw.position)},${csvEscape(kw.impressions)}`);
      });
    }
  }

  return sections.join("\n");
}

export function toJSON(
  profile: StoredProfile,
  score: ProfileScore,
  stats: StoredStats | null
): string {
  return JSON.stringify(
    {
      meta: {
        exportedBy: "ProfileSEO",
        version: EXPORT_VERSION,
        generatedAt: new Date().toISOString(),
      },
      profile,
      score,
      stats,
    },
    null,
    2
  );
}
