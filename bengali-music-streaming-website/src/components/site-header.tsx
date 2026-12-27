"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { CloseIcon, MenuIcon, SearchIcon } from "@/components/icons";
import { cn } from "@/lib/format";
import { SITE_NAME, SITE_SHORT_NAME } from "@/lib/site";

const NAV = [
  { href: "/", label: "হোম" },
  { href: "/trending", label: "ট্রেন্ডিং" },
  { href: "/#genres", label: "জনরা" },
  { href: "/#artists", label: "শিল্পী" },
  { href: "/favorites", label: "লাইক করা গান" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07060c]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5" onClick={() => setMenuOpen(false)}>
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[var(--brand)] to-[var(--brand-2)] text-lg font-black text-white shadow-lg shadow-rose-500/30">
            B
          </span>
          <span className="leading-none">
            <span className="font-display block text-xl font-extrabold tracking-tight">
              {SITE_SHORT_NAME}
            </span>
            <span className="block text-[11px] tracking-wide text-white/45">
              Song · বাংলা মিউজিক
            </span>
          </span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => {
            const active = item.href === pathname || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-full px-3.5 py-2 text-sm transition",
                  active ? "bg-white/10 text-white" : "text-white/60 hover:bg-white/5 hover:text-white",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <form action="/search" className="hidden md:block">
            <label className="relative block">
              <span className="sr-only">খুঁজুন</span>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                name="q"
                placeholder="গান বা শিল্পী খুঁজুন"
                className="w-52 rounded-full border border-white/10 bg-white/[0.04] py-2 pl-10 pr-3 text-sm text-white placeholder:text-white/35 outline-none transition focus:w-64 focus:border-[var(--brand)]/60 focus:bg-black/40"
              />
            </label>
          </form>
          <button
            type="button"
            onClick={() => setSearchOpen((open) => !open)}
            aria-label="খুঁজুন"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition hover:text-white md:hidden"
          >
            {searchOpen ? <CloseIcon className="h-4 w-4" /> : <SearchIcon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="মেনু"
            aria-expanded={menuOpen}
            className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition hover:text-white lg:hidden"
          >
            {menuOpen ? <CloseIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-white/10 px-4 py-3 md:hidden">
          <form action="/search">
            <label className="relative block">
              <span className="sr-only">খুঁজুন</span>
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
              <input
                name="q"
                autoFocus
                placeholder="গান বা শিল্পী খুঁজুন"
                className="w-full rounded-full border border-white/10 bg-white/[0.04] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-white/35 outline-none focus:border-[var(--brand)]/60"
              />
            </label>
          </form>
        </div>
      )}

      {menuOpen && (
        <nav className="border-t border-white/10 px-4 py-2 lg:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              className="block rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
