"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/keywords", label: "Keywords", icon: "🔑" },
  { href: "/dashboard/history", label: "Historique", icon: "📈" },
  { href: "/dashboard/editor", label: "Éditeur", icon: "✏️" },
  { href: "/dashboard/profile", label: "Mon Profil", icon: "👤" },
  { href: "/dashboard/export", label: "Export", icon: "📥" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 bg-white border-r border-[#e5e7eb] flex flex-col min-h-screen p-4">
      <Link href="/dashboard" className="text-lg font-bold mb-8 block">
        <span className="text-[#FC5757]">profile</span>
        <span className="text-[#1a1a2e]">SEO</span>
      </Link>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-3 py-2 rounded-r-md text-sm transition-colors ${
                isActive
                  ? "bg-[#FC575711] text-[#FC5757] border-l-2 border-[#FC5757] font-semibold"
                  : "text-[#9ca3af] hover:text-[#1a1a2e] border-l-2 border-transparent"
              }`}
            >
              <span className="text-sm">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-4">
        <a
          href="https://www.malt.fr/dashboard/freelancer/analytics"
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full py-2 px-3 bg-[#7B61FF] text-white text-sm rounded-lg font-semibold hover:bg-[#6a52e0] transition-colors text-center"
        >
          ⚡ Ouvrir Malt
        </a>
        <p className="text-[10px] text-[#9ca3af] text-center mt-1">
          L&apos;extension sync au passage
        </p>
      </div>
    </aside>
  );
}
