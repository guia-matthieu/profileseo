import Link from "next/link";

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-10 border border-[#e5e7eb] text-center">
      <h2 className="text-xl font-semibold mb-3">{title}</h2>
      {description ? (
        <p className="text-sm text-[#6b7280] mb-6 max-w-md mx-auto">
          {description}
        </p>
      ) : null}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/install"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#FC5757] text-white rounded-lg text-sm font-semibold hover:bg-[#e04646] transition-colors"
        >
          Install the extension
        </Link>
        <a
          href="https://www.malt.fr/dashboard/freelancer/analytics"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#7B61FF] text-white rounded-lg text-sm font-semibold hover:bg-[#6a52e0] transition-colors"
        >
          Open Malt
        </a>
      </div>
    </div>
  );
}
