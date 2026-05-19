import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Installer l'extension",
  description:
    "Installer l'extension Chrome ProfileSEO en mode développeur. 30 secondes, source MIT, aucun compte.",
};

const GITHUB_URL = "https://github.com/guia-matthieu/profileseo";
const GITHUB_ZIP = "https://github.com/guia-matthieu/profileseo/archive/refs/heads/main.zip";

export default function InstallPage() {
  return (
    <div className="min-h-screen bg-[#fafafa]">
      <nav className="flex items-center justify-between px-8 py-5 max-w-5xl mx-auto">
        <Link href="/" className="text-xl font-extrabold text-[#b52330]">
          ProfileSEO
        </Link>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2.5 border border-[#1a1a2e] text-[#1a1a2e] rounded-xl text-sm font-semibold hover:bg-[#1a1a2e] hover:text-white transition-colors"
        >
          GitHub
        </a>
      </nav>

      <main className="px-8 py-12 max-w-2xl mx-auto">
        <p className="text-xs uppercase tracking-widest text-[#9ca3af] mb-4">
          Chrome Web Store · en cours de review
        </p>
        <h1 className="text-4xl font-extrabold text-[#191c1d] mb-4">
          Installer l&apos;extension en 30 secondes
        </h1>
        <p className="text-[#6b7280] mb-10 leading-relaxed">
          En attendant la validation du Chrome Web Store, l&apos;extension
          s&apos;installe en mode développeur (load unpacked). C&apos;est
          gratuit, sans compte, et le code reste auditable sur ton disque.
        </p>

        <Step n="1" title="Télécharge le code">
          <p className="text-sm text-[#6b7280] mb-3">
            Récupère le repo via Git, ou télécharge l&apos;archive ZIP :
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <a
              href={GITHUB_ZIP}
              className="inline-flex items-center justify-center px-4 py-2 bg-[#1a1a2e] text-white rounded-lg text-sm font-semibold hover:opacity-90"
            >
              Télécharger ZIP
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-4 py-2 bg-white border border-[#e5e7eb] text-[#1a1a2e] rounded-lg text-sm font-semibold hover:border-[#1a1a2e]"
            >
              Voir le repo
            </a>
          </div>
        </Step>

        <Step n="2" title="Ouvre la page des extensions Chrome">
          <p className="text-sm text-[#6b7280] mb-3">
            Tape ceci dans la barre d&apos;adresse :
          </p>
          <code className="block bg-[#1a1a2e] text-[#fafafa] px-4 py-3 rounded-lg text-sm font-mono">
            chrome://extensions/
          </code>
        </Step>

        <Step n="3" title="Active le mode développeur">
          <p className="text-sm text-[#6b7280]">
            Toggle en haut à droite. C&apos;est ce qui permet de charger une
            extension non-signée — strictement nécessaire tant que le Web Store
            n&apos;a pas validé la review.
          </p>
        </Step>

        <Step n="4" title="Charger l'extension non empaquetée">
          <p className="text-sm text-[#6b7280] mb-2">
            Clique sur <strong>Load unpacked</strong> (Charger
            l&apos;extension non empaquetée) et sélectionne le dossier{" "}
            <code className="px-1.5 py-0.5 bg-[#f3f4f5] rounded text-xs">
              extension/
            </code>{" "}
            du repo téléchargé.
          </p>
          <p className="text-xs text-[#9ca3af]">
            L&apos;extension apparaît dans la liste. Tu peux la pin dans la
            barre d&apos;outils pour la garder à portée.
          </p>
        </Step>

        <Step n="5" title="Va sur ton profil Malt">
          <p className="text-sm text-[#6b7280] mb-3">
            Visite (connecté) :
          </p>
          <ul className="text-sm text-[#6b7280] space-y-1 list-disc pl-5">
            <li>
              <code className="px-1.5 py-0.5 bg-[#f3f4f5] rounded text-xs">
                malt.fr/profile/&lt;ton-slug&gt;
              </code>
            </li>
            <li>
              <code className="px-1.5 py-0.5 bg-[#f3f4f5] rounded text-xs">
                malt.fr/dashboard/freelancer/analytics
              </code>
            </li>
          </ul>
          <p className="text-sm text-[#6b7280] mt-3">
            L&apos;extension scrape les deux pages et stocke localement
            (chrome.storage.local). Aucune requête sortante autre que Malt
            lui-même.
          </p>
        </Step>

        <Step n="6" title="Ouvre le dashboard ProfileSEO" last>
          <p className="text-sm text-[#6b7280] mb-4">
            Reviens ici et clique :
          </p>
          <Link
            href="/dashboard"
            className="inline-block px-6 py-3 bg-gradient-to-r from-[#b52330] to-[#ff5a5f] text-white rounded-xl text-sm font-bold hover:opacity-90 transition-opacity"
          >
            Ouvrir le dashboard →
          </Link>
        </Step>

        <div className="mt-16 bg-white rounded-2xl p-6 border border-[#e5e7eb]">
          <h3 className="font-bold text-[#191c1d] mb-2 text-sm">
            Quelque chose casse ?
          </h3>
          <p className="text-sm text-[#6b7280]">
            L&apos;UI Malt évolue. Si l&apos;extension ne scrape plus rien,
            ouvre une issue sur{" "}
            <a
              href={`${GITHUB_URL}/issues`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b52330] underline"
            >
              GitHub
            </a>{" "}
            avec un screenshot. Les PRs qui réparent les sélecteurs sont les
            bienvenues.
          </p>
        </div>
      </main>

      <footer className="px-8 py-8 border-t border-[#f3f4f5] text-center text-xs text-[#9ca3af]">
        <p>ProfileSEO — Audit SEO open-source pour freelances Malt · MIT</p>
      </footer>
    </div>
  );
}

function Step({
  n,
  title,
  children,
  last,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <section className={last ? "" : "mb-10 pb-10 border-b border-[#f3f4f5]"}>
      <div className="flex items-center gap-3 mb-3">
        <span className="w-8 h-8 rounded-full bg-gradient-to-r from-[#b52330] to-[#ff5a5f] text-white flex items-center justify-center text-sm font-bold shrink-0">
          {n}
        </span>
        <h2 className="font-bold text-[#191c1d] text-lg">{title}</h2>
      </div>
      <div className="pl-11">{children}</div>
    </section>
  );
}
