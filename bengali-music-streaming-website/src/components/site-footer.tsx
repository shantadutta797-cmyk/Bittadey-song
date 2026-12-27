import Link from "next/link";
import { SITE_NAME, SITE_SHORT_NAME } from "@/lib/site";

const LINKS = [
  { href: "/", label: "হোম" },
  { href: "/trending", label: "ট্রেন্ডিং চার্ট" },
  { href: "/#genres", label: "সব জনরা" },
  { href: "/#artists", label: "শিল্পীগণ" },
  { href: "/favorites", label: "লাইক করা গান" },
];

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-white/10 bg-black/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[var(--brand)] to-[var(--brand-2)] text-lg font-black text-white">
              B
            </span>
            <span className="font-display text-xl font-extrabold">{SITE_NAME}</span>
          </div>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-white/50">
            বাংলাদেশ ও পশ্চিমবঙ্গের সব ধরনের বাংলা গান — আধুনিক, ব্যান্ড, লোকগীতি, রবীন্দ্রসংগীত,
            নজরুলগীতি, হিপ-হপ, চলচ্চিত্র ও দেশাত্মবোধক — এক জায়গায়। থাম্বনেইলে ক্লিক করলেই গান বাজবে।
          </p>
          <p className="mt-4 text-xs text-white/35">
            সব গান ইউটিউবের পাবলিক স্ট্রিম থেকে বাজানো হয়। গানের স্বত্ব সংশ্লিষ্ট শিল্পী ও প্রযোজকের।
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
              দ্রুত লিংক
            </p>
            <ul className="space-y-2">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-white/60 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
              জনপ্রিয় জনরা
            </p>
            <ul className="space-y-2 text-sm text-white/60">
              <li>
                <Link href="/genre/adhunik" className="transition hover:text-white">
                  আধুনিক গান
                </Link>
              </li>
              <li>
                <Link href="/genre/band" className="transition hover:text-white">
                  ব্যান্ড ও রক
                </Link>
              </li>
              <li>
                <Link href="/genre/folk" className="transition hover:text-white">
                  লোকগীতি
                </Link>
              </li>
              <li>
                <Link href="/genre/hiphop" className="transition hover:text-white">
                  হিপ-হপ
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/5 px-4 py-5 text-center text-xs text-white/30 sm:px-6">
        © {new Date().getFullYear()} {SITE_SHORT_NAME} — বাংলা সংগীতের ঠিকানা। ভালোবেসে তৈরি।
      </div>
    </footer>
  );
}
