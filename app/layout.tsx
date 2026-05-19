import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

const UMAMI_WEBSITE_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
const UMAMI_URL = process.env.NEXT_PUBLIC_UMAMI_URL || "https://analytics.guia.fr";

export const metadata: Metadata = {
  metadataBase: new URL("https://profileseo.fr"),
  title: {
    default: "ProfileSEO — Audit SEO gratuit + export LLM pour ton profil Malt",
    template: "%s · ProfileSEO",
  },
  description:
    "Extension Chrome open-source. Audit SEO 9 piliers, export Markdown/CSV/JSON pour ChatGPT, Claude ou Gemini. Pas d'inscription, pas de serveur, MIT. Construit par Guia pour les freelances qui veulent vraiment passer à l'IA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <head>
        {UMAMI_WEBSITE_ID ? (
          <Script
            defer
            src={`${UMAMI_URL}/script.js`}
            data-website-id={UMAMI_WEBSITE_ID}
          />
        ) : null}
      </head>
      <body className={`${inter.className} bg-[#fafafa] text-[#1a1a2e]`}>
        {children}
      </body>
    </html>
  );
}
