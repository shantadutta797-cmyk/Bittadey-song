import type { Metadata } from "next";
import Link from "next/link";
import { SearchIcon } from "@/components/icons";
import { SectionHeading } from "@/components/section-heading";
import { SongRow } from "@/components/song-card";
import { getAllSongs, getGenres, searchSongs } from "@/lib/queries";
import { toBn } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "গান খুঁজুন",
  description: `বাংলা গান, শিল্পী ও অ্যালবাম খুঁজুন ${SITE_NAME}-এ।`,
};

type Props = { searchParams: Promise<{ q?: string }> };

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const [results, genres, allSongs] = await Promise.all([
    query ? searchSongs(query, 60) : Promise.resolve([]),
    getGenres(),
    getAllSongs(),
  ]);
  const popular = allSongs.slice(0, 6);

  return (
    <div className="rise-in">
      <SectionHeading
        title={query ? `“${query}” এর ফলাফল` : "গান খুঁজুন"}
        eyebrow="সার্চ"
        description={
          query
            ? `${toBn(results.length)} টি গান পাওয়া গেছে।`
            : "গানের নাম, শিল্পী বা অ্যালবাম লিখে খুঁজুন।"
        }
      />

      <form action="/search" className="panel mb-8 flex flex-col gap-3 rounded-3xl p-4 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">খুঁজুন</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            name="q"
            defaultValue={query}
            autoFocus={!query}
            placeholder="যেমন: হাবিব ওয়াহিদ, মনের মানুষ, নজরুল…"
            className="w-full rounded-full border border-white/10 bg-black/30 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[var(--brand)]/60"
          />
        </label>
        <button type="submit" className="btn-brand rounded-full px-6 py-3 text-sm font-semibold">
          খুঁজুন
        </button>
      </form>

      {query && results.length > 0 && (
        <div className="panel rounded-3xl p-2 sm:p-3">
          <div className="divide-y divide-white/5">
            {results.map((song, index) => (
              <SongRow key={song.youtubeId} song={song} list={results} position={index + 1} />
            ))}
          </div>
        </div>
      )}

      {query && results.length === 0 && (
        <div className="panel rounded-3xl p-10 text-center">
          <p className="font-display text-xl font-bold">কিছু পাওয়া যায়নি</p>
          <p className="mt-2 text-sm text-white/50">
            অন্য বানানে চেষ্টা করুন, অথবা নিচের জনরা থেকে গান বেছে নিন।
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {genres.map((genre) => (
              <Link
                key={genre.slug}
                href={`/genre/${genre.slug}`}
                className="chip rounded-full px-4 py-1.5 text-[13px]"
              >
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
              <Link
                key={genre.slug}
                href={`/genre/${genre.slug}`}
                className="chip rounded-full px-4 py-2 text-[13px]"
              >
                {genre.name}
              </Link>
            ))}
          </div>

          <SectionHeading title="এখন সবচেয়ে জনপ্রিয়" eyebrow="জনপ্রিয়" />
          <div className="panel rounded-3xl p-2 sm:p-3">
            <div className="divide-y divide-white/5">
              {popular.map((song, index) => (
                <SongRow key={song.youtubeId} song={song} list={allSongs} position={index + 1} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
