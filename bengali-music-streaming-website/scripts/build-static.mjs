// Builds a static export of the site into <repo>/docs for GitHub Pages.
//
// The dynamic Next.js app (with Postgres) is NOT modified. This script:
//   1. copies the app to a temp dir (node_modules symlinked),
//   2. applies static-only adjustments to the COPY only:
//      - next.config.ts -> output:"export" + basePath + trailingSlash
//      - removes `export const dynamic = "force-dynamic"` lines
//      - removes src/app/api (play/like counters need a server; the static
//        build still plays via YouTube and keeps favorites in localStorage,
//        and the player's fetches to /api simply fail silently)
//      - adds generateStaticParams to song/artist/genre pages
//      - replaces the search page with a client-side version over
//        build-time baked songs (searchParams is unsupported in exports)
//      - points the header search forms at the Pages subpath
//   3. builds with demo-mode data (DATABASE_URL unset -> in-memory catalog)
//   4. copies the export to <repo>/docs (+ .nojekyll)
//
// Usage: npm run build:static
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import os from "node:os";
import path from "node:path";

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(appDir, "..");
const BASE_PATH = "/Bittadey-song";
const SITE_URL = `https://shantadutta797-cmyk.github.io${BASE_PATH}`;

const tmp = mkdtempSync(path.join(os.tmpdir(), "bittadey-static-"));
console.log(`[build-static] staging copy in ${tmp}`);

// 1. Copy app (skip installed deps + build output), then link node_modules.
cpSync(appDir, tmp, {
  recursive: true,
  filter: (src) => {
    const rel = path.relative(appDir, src);
    if (!rel) return true;
    const top = rel.split(path.sep)[0];
    return !["node_modules", ".next", "out", "docs"].includes(top);
  },
});
symlinkSync(path.join(appDir, "node_modules"), path.join(tmp, "node_modules"), "dir");

// 2a. Static next.config (copy only).
writeFileSync(
  path.join(tmp, "next.config.ts"),
  `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: "${BASE_PATH}",
  images: { unoptimized: true },
};

export default nextConfig;
`,
);

// 2b. Remove API routes (copy only, see header comment).
rmSync(path.join(tmp, "src/app/api"), { recursive: true, force: true });

// 2c. Strip force-dynamic declarations (incompatible with static export).
function walk(dir, fn) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, fn);
    else fn(p);
  }
}
walk(path.join(tmp, "src"), (p) => {
  if (!/\.(ts|tsx)$/.test(p)) return;
  const orig = readFileSync(p, "utf8");
  // robots/sitemap route handlers must be force-static in export mode;
  // everything else simply drops the force-dynamic declaration.
  const isMetadataRoute = /(^|\/)(robots|sitemap)\.ts$/.test(p);
  const next = isMetadataRoute
    ? /export const dynamic =/.test(orig)
      ? orig.replace(
          /export const dynamic = "force-dynamic";/,
          'export const dynamic = "force-static";',
        )
      : `${orig}\nexport const dynamic = "force-static";\n`
    : orig.replace(/export const dynamic = "force-dynamic";\n/g, "");
  if (next !== orig) writeFileSync(p, next);
});

// 2d. Header search forms must target the Pages subpath.
const headerPath = path.join(tmp, "src/components/site-header.tsx");
if (existsSync(headerPath)) {
  const header = readFileSync(headerPath, "utf8").replaceAll(
    'action="/search"',
    `action="${BASE_PATH}/search"`,
  );
  writeFileSync(headerPath, header);
}

// 2e. generateStaticParams for dynamic pages (demo-mode data at build time).
function injectStaticParams(relPath, importLine, fnCode) {
  const p = path.join(tmp, relPath);
  const orig = readFileSync(p, "utf8");
  writeFileSync(p, `${importLine}\n${orig}\n${fnCode}\n`);
}
injectStaticParams(
  "src/app/song/[youtubeId]/page.tsx",
  'import { getAllSongs as _staticSongs } from "@/lib/queries";',
  `export async function generateStaticParams() {
  const songs = await _staticSongs();
  return songs.map((song) => ({ youtubeId: song.youtubeId }));
}`,
);
injectStaticParams(
  "src/app/genre/[slug]/page.tsx",
  'import { getGenres as _staticGenres } from "@/lib/queries";',
  `export async function generateStaticParams() {
  const genres = await _staticGenres();
  return genres.map((genre) => ({ slug: genre.slug }));
}`,
);
injectStaticParams(
  "src/app/artist/[slug]/page.tsx",
  'import { getArtists as _staticArtists } from "@/lib/queries";',
  `export async function generateStaticParams() {
  const artists = await _staticArtists(1000);
  return artists.map((artist) => ({ slug: artist.slug }));
}`,
);

// 2f. Client-side search page for the static build (copy only).
const searchDir = path.join(tmp, "src/app/search");
mkdirSync(searchDir, { recursive: true });
writeFileSync(
  path.join(searchDir, "page.tsx"),
  `import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";
import { getAllSongs, getGenres } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";
import { SearchClient } from "./search-client";

export const metadata: Metadata = {
  title: "গান খুঁজুন",
  description: \`বাংলা গান, শিল্পী ও অ্যালবাম খুঁজুন \${SITE_NAME}-এ।\`,
};

export default async function SearchPage() {
  const [songs, genres] = await Promise.all([getAllSongs(), getGenres()]);
  return (
    <div className="rise-in">
      <SectionHeading
        title="গান খুঁজুন"
        eyebrow="সার্চ"
        description="গানের নাম, শিল্পী বা অ্যালবাম লিখে খুঁজুন।"
      />
      <SearchClient songs={songs} genres={genres} />
    </div>
  );
}
`,
);
writeFileSync(
  path.join(searchDir, "search-client.tsx"),
  `"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { SearchIcon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { SongRow } from "@/components/song-card";
import type { Genre, Song } from "@/lib/queries";
import { toBn } from "@/lib/format";

export function SearchClient({ songs, genres }: { songs: Song[]; genres: Genre[] }) {
  const [query, setQuery] = useState("");
  const [input, setInput] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    setQuery(q.trim());
    setInput(q);
  }, []);

  const needle = query.toLowerCase();
  const results = needle
    ? songs
        .filter((song) =>
          \`\${song.title} \${song.titleBn ?? ""} \${song.artist} \${song.album ?? ""}\`
            .toLowerCase()
            .includes(needle),
        )
        .slice(0, 60)
    : [];
  const popular = songs.slice(0, 6);

  return (
    <>
      <form
        className="panel mb-8 flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(input.trim());
          const url = input.trim() ? \`?q=\${encodeURIComponent(input.trim())}\` : window.location.pathname;
          window.history.replaceState(null, "", url);
        }}
      >
        <label className="relative flex-1">
          <span className="sr-only">খুঁজুন</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="যেমন: হাবিব ওয়াহিদ, মনের মানুষ, নজরুল…"
            className="w-full rounded-full border border-white/10 bg-black/30 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[var(--brand)]/60"
          />
        </label>
        <button type="submit" className="btn-brand rounded-full px-6 py-3 text-sm font-semibold">
          খুঁজুন
        </button>
      </form>

      {query && results.length > 0 && (
        <>
          <p className="mb-4 text-sm text-white/50">{toBn(results.length)} টি গান পাওয়া গেছে।</p>
          <div className="panel rounded-3xl p-2 sm:p-3">
            <div className="divide-y divide-white/5">
              {results.map((song, index) => (
                <SongRow key={song.youtubeId} song={song} list={results} position={index + 1} />
              ))}
            </div>
          </div>
        </>
      )}

      {query && results.length === 0 && (
        <div className="panel rounded-3xl p-10 text-center">
          <p className="font-display text-xl font-bold">কিছু পাওয়া যায়নি</p>
          <p className="mt-2 text-sm text-white/50">
            অন্য বানানে চেষ্টা করুন, অথবা নিচের জনরা থেকে গান বেছে নিন।
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {genres.map((genre) => (
              <Link key={genre.slug} href={\`/genre/\${genre.slug}\`} className="chip rounded-full px-4 py-1.5 text-[13px]">
                {genre.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {!query && (
        <>
          <SectionHeading title="জনরা ঘেঁটে দেখুন" eyebrow="জনরা" />
          <div className="mb-10 flex flex-wrap gap-2">
            {genres.map((genre) => (
              <Link key={genre.slug} href={\`/genre/\${genre.slug}\`} className="chip rounded-full px-4 py-2 text-[13px]">
                {genre.name}
              </Link>
            ))}
          </div>
          <SectionHeading title="এখন সবচেয়ে জনপ্রিয়" eyebrow="জনপ্রিয়" />
          <div className="panel rounded-3xl p-2 sm:p-3">
            <div className="divide-y divide-white/5">
              {popular.map((song, index) => (
                <SongRow key={song.youtubeId} song={song} list={songs} position={index + 1} />
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}
`,
);

// 3. Build the copy in demo mode (no DATABASE_URL).
const env = { ...process.env, NEXT_PUBLIC_SITE_URL: SITE_URL, NEXT_TELEMETRY_DISABLED: "1" };
delete env.DATABASE_URL;
delete env.DATABASE_POOL_MAX;
console.log("[build-static] running next build (static export, demo data)...");
// --webpack: Turbopack refuses to follow the symlinked node_modules
// outside the staged workspace root; webpack handles it fine.
const result = spawnSync("npx", ["next", "build", "--webpack"], { cwd: tmp, env, stdio: "inherit" });
if (result.status !== 0) {
  console.error("[build-static] build failed");
  process.exit(result.status ?? 1);
}

// 4. Publish to <repo>/docs.
const docsDir = path.join(repoRoot, "docs");
rmSync(docsDir, { recursive: true, force: true });
cpSync(path.join(tmp, "out"), docsDir, { recursive: true });
writeFileSync(path.join(docsDir, ".nojekyll"), "");

let fileCount = 0;
walk(docsDir, () => {
  fileCount += 1;
});
console.log(`[build-static] done: ${fileCount} files -> ${docsDir}`);
console.log(`[build-static] enable GitHub Pages on branch with source /docs, then open ${SITE_URL}/`);
