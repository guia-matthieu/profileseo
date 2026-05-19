import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "ProfileSEO — Audit SEO gratuit + export LLM pour ton profil Malt",
  description:
    "Extension Chrome open-source. Audit SEO 9 piliers, export Markdown/CSV/JSON pour ChatGPT, Claude ou Gemini. Pas d'inscription, pas de serveur, MIT. Par Guia, pour les freelances qui veulent vraiment passer à l'IA.",
  openGraph: {
    title: "ProfileSEO — Audit gratuit pour ton profil Malt",
    description:
      "Extension Chrome + site statique. Audit 9 piliers, export LLM-ready. Pas de compte, pas de serveur. MIT.",
    url: "https://profileseo.fr",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "ProfileSEO — Free SEO audit for your Malt profile",
    description:
      "Chrome extension + static site. 9-pillar audit, LLM-ready Markdown export. No signup, no backend. MIT.",
  },
};

const GITHUB_URL = "https://github.com/guia-matthieu/profileseo";
const DASHBOARD_URL = "/dashboard";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 max-w-5xl mx-auto">
        <span className="text-xl font-extrabold text-[#b52330]">
          ProfileSEO
        </span>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 border border-[#1a1a2e] text-[#1a1a2e] rounded-xl text-sm font-semibold hover:bg-[#1a1a2e] hover:text-white transition-colors"
        >
          GitHub
        </a>
      </nav>

      {/* Hero */}
      <section className="px-8 pt-16 pb-20 max-w-3xl mx-auto text-center">
        <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-5">
          Open-source · MIT · 100 % local
        </p>
        <h1 className="text-5xl font-extrabold leading-tight tracking-tight text-[#191c1d] mb-6">
          Audit SEO de ton profil Malt,
          <br />
          <span className="text-[#b52330]">prêt à coller dans Claude.</span>
        </h1>
        <p className="text-lg text-[#6b7280] max-w-xl mx-auto mb-10 leading-relaxed">
          Une extension Chrome scrape ton profil + tes stats, génère un audit
          déterministe sur 9 piliers de visibilité, et exporte tout en
          Markdown. Tu colles dans ChatGPT, Claude ou Gemini, tu demandes une
          réécriture. Aucune donnée ne quitte ton navigateur.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/install"
            className="inline-block px-8 py-4 bg-gradient-to-r from-[#b52330] to-[#ff5a5f] text-white rounded-xl text-base font-bold hover:opacity-90 transition-opacity"
          >
            Installer l&apos;extension
          </Link>
          <Link
            href={DASHBOARD_URL}
            className="inline-block px-8 py-4 bg-white border border-[#e5e7eb] text-[#1a1a2e] rounded-xl text-base font-bold hover:border-[#1a1a2e] transition-colors"
          >
            Ouvrir le dashboard
          </Link>
        </div>
        <p className="text-xs text-[#9ca3af] mt-3">
          Pas d&apos;inscription. Pas de serveur. Pas de tracker tiers.
        </p>
      </section>

      {/* Features */}
      <section className="px-8 py-16 max-w-4xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          <FeatureCard
            icon="🎯"
            title="Audit SEO 9 piliers"
            description="Les 9 piliers qui font qu'un profil freelance Malt se positionne (titre SEO, TJM, description orientée client, signaux de preuve...) appliqués automatiquement. Note 0-100, grade A-F, recommandations par pilier."
          />
          <FeatureCard
            icon="📄"
            title="Export LLM-ready"
            description="Téléchargement Markdown, CSV ou JSON. Le format Markdown est conçu pour être collé tel quel dans Claude, ChatGPT ou Gemini — sections, tableaux, recommandations."
          />
          <FeatureCard
            icon="🔒"
            title="100 % local"
            description="Tes données restent dans ton navigateur (chrome.storage + localStorage). Aucune base, aucun compte, aucun serveur. Vérifie le code, vérifie la console réseau."
          />
          <FeatureCard
            icon="🧮"
            title="Scoring déterministe"
            description="Pas de LLM dans le scoring. Des fonctions pures testées (vitest). Tu peux faire évoluer ton profil et voir le score bouger sans aléatoire."
          />
          <FeatureCard
            icon="📦"
            title="MIT, walk-away"
            description="Code ouvert. Fork, audit, modifie. Aucun engagement de maintenance — c'est une preuve de pattern, pas un SaaS."
          />
          <FeatureCard
            icon="🪶"
            title="Aucune dépendance lourde"
            description="Pas de Next.js auth, pas de DB, pas de queue. Un export statique servi en file_server. Une extension MV3. C'est tout."
          />
        </div>
      </section>

      {/* How it works */}
      <section className="px-8 py-16 max-w-3xl mx-auto">
        <h2 className="text-3xl font-extrabold text-center text-[#191c1d] mb-12">
          Comment ça marche
        </h2>
        <div className="space-y-8">
          <Step
            n="1"
            title="Installe l'extension Chrome"
            description="Load unpacked depuis chrome://extensions/ (Web Store en cours de review). 30 secondes."
          />
          <Step
            n="2"
            title="Visite ton profil Malt"
            description="Connecté à Malt, ouvre ton profil public + ton dashboard freelancer. L'extension scrape automatiquement et stocke dans chrome.storage.local."
          />
          <Step
            n="3"
            title="Ouvre le dashboard ProfileSEO"
            description="Score sur 100, breakdown par pilier, recommandations. Tu peux exporter en MD/CSV/JSON et coller dans ton LLM préféré pour une réécriture."
          />
        </div>
      </section>

      {/* Privacy strip */}
      <section className="px-8 py-12 max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl p-8 border border-[#e5e7eb]">
          <h3 className="font-bold text-[#191c1d] mb-3">
            Vie privée — vérifiable
          </h3>
          <p className="text-sm text-[#6b7280] leading-relaxed mb-3">
            Aucune donnée de profil ne sort de ton navigateur. Le site
            companion utilise un compteur de pageviews{" "}
            <a
              href="https://umami.is"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b52330] underline"
            >
              Umami
            </a>{" "}
            auto-hébergé (pas de cookies, pas de PII). Ouvre l&apos;onglet
            réseau de tes DevTools sur /dashboard — tu verras des assets
            statiques et un seul beacon Umami. Rien d&apos;autre.
          </p>
          <p className="text-sm text-[#6b7280]">
            Le code est{" "}
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b52330] underline"
            >
              ouvert sur GitHub
            </a>
            . Vérifie tout par toi-même.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="px-8 py-20 text-center">
        <h2 className="text-3xl font-extrabold text-[#191c1d] mb-4">
          Prêt à voir ton score ?
        </h2>
        <p className="text-[#6b7280] mb-8 max-w-md mx-auto">
          Installe l&apos;extension, ouvre ton profil Malt, télécharge ton
          audit. Cinq minutes.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/install"
            className="inline-block px-8 py-4 bg-gradient-to-r from-[#b52330] to-[#ff5a5f] text-white rounded-xl text-base font-bold hover:opacity-90 transition-opacity"
          >
            Installer l&apos;extension
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-8 py-4 bg-white border border-[#e5e7eb] text-[#1a1a2e] rounded-xl text-base font-bold hover:border-[#1a1a2e] transition-colors"
          >
            Voir sur GitHub
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-8 py-10 border-t border-[#f3f4f5] text-center text-xs text-[#9ca3af] max-w-2xl mx-auto">
        <p className="font-semibold text-[#6b7280]">
          ProfileSEO — Audit SEO open-source pour freelances Malt · MIT
        </p>
        <p className="mt-3 leading-relaxed">
          Construit par{" "}
          <a
            href="https://guia.fr"
            className="text-[#b52330] hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Guia
          </a>
          {" "}— on aide les experts indépendants à passer vraiment à l&apos;IA
          dans leur métier, sans devenir développeur.
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-xl p-6 border border-[#f3f4f5]">
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="font-bold text-sm text-[#191c1d] mb-2">{title}</h3>
      <p className="text-xs text-[#6b7280] leading-relaxed">{description}</p>
    </div>
  );
}

function Step({
  n,
  title,
  description,
}: {
  n: string;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4 items-start">
      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#b52330] to-[#ff5a5f] text-white flex items-center justify-center text-sm font-bold shrink-0">
        {n}
      </div>
      <div>
        <h3 className="font-bold text-[#191c1d] mb-1">{title}</h3>
        <p className="text-sm text-[#6b7280]">{description}</p>
      </div>
    </div>
  );
}
