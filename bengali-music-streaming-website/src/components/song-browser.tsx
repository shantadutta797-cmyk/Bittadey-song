"use client";

import { useMemo, useState } from "react";
import { SearchIcon } from "@/components/icons";
import { SongCard } from "@/components/song-card";
import type { Genre, Song } from "@/lib/queries";
import { cn, moodLabel } from "@/lib/format";

const SORTS = [
  { key: "popular", label: "জনপ্রিয়" },
  { key: "new", label: "নতুন" },
  { key: "az", label: "নাম অনুযায়ী" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];

export function SongBrowser({
  songs,
  genres,
  initialGenre = "all",
}: {
  songs: Song[];
  genres: Genre[];
  initialGenre?: string;
}) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState(initialGenre);
  const [mood, setMood] = useState("all");
  const [sort, setSort] = useState<SortKey>("popular");
  const [visible, setVisible] = useState(12);

  const moods = useMemo(() => {
    const set = new Set<string>();
    for (const song of songs) {
      if (genre === "all" || song.genreSlug === genre) set.add(song.mood);
    }
    return Array.from(set);
  }, [songs, genre]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = songs.filter((song) => {
      if (genre !== "all" && song.genreSlug !== genre) return false;
      if (mood !== "all" && song.mood !== mood) return false;
      if (!needle) return true;
      const haystack = `${song.title} ${song.titleBn ?? ""} ${song.artist} ${song.album ?? ""} ${song.genreName}`.toLowerCase();
      return haystack.includes(needle);
    });
    const sorted = [...list];
    if (sort === "popular") sorted.sort((a, b) => b.plays - a.plays);
    else if (sort === "new") sorted.sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0));
    else sorted.sort((a, b) => (a.titleBn ?? a.title).localeCompare(b.titleBn ?? b.title, "bn"));
    return sorted;
  }, [songs, query, genre, mood, sort]);

  const shown = filtered.slice(0, visible);

  return (
    <div className="panel rounded-3xl p-4 sm:p-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative flex-1">
          <span className="sr-only">গান খুঁজুন</span>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/35" />
          <input
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setVisible(12);
            }}
            placeholder="গান, শিল্পী বা অ্যালবাম খুঁজুন…"
            className="w-full rounded-full border border-white/10 bg-black/25 py-3 pl-11 pr-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-[var(--brand)]/60 focus:bg-black/40"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          {SORTS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setSort(item.key)}
              className={cn(
                "chip rounded-full px-3.5 py-1.5 text-xs",
                sort === item.key && "chip-active",
              )}
            >
              {item.label}
            </button>
          ))}
          <select
            value={mood}
            onChange={(event) => {
              setMood(event.target.value);
              setVisible(12);
            }}
            className="rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white/80 outline-none"
            aria-label="মুড"
          >
            <option value="all">সব মুড</option>
            {moods.map((item) => (
              <option key={item} value={item}>
                {moodLabel(item)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="hide-scrollbar mt-4 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => {
            setGenre("all");
            setMood("all");
            setVisible(12);
          }}
          className={cn("chip shrink-0 rounded-full px-4 py-1.5 text-[13px]", genre === "all" && "chip-active")}
        >
          সব জনরা
        </button>
        {genres.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => {
              setGenre(item.slug);
              setMood("all");
              setVisible(12);
            }}
            className={cn(
              "chip shrink-0 rounded-full px-4 py-1.5 text-[13px]",
              genre === item.slug && "chip-active",
            )}
          >
            {item.name}
          </button>
        ))}
      </div>

      <p className="mt-4 text-xs text-white/45">{filtered.length} টি গান পাওয়া গেছে</p>

      {shown.length === 0 ? (
        <p className="py-14 text-center text-sm text-white/50">
          এই ফিল্টারে কোনো গান নেই। অন্য জনরা বা শব্দ দিয়ে খুঁজে দেখুন।
        </p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((song) => (
            <SongCard key={song.youtubeId} song={song} list={filtered} />
          ))}
        </div>
      )}

      {visible < filtered.length && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => setVisible((value) => value + 12)}
            className="rounded-full border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-medium text-white/85 transition hover:border-white/35 hover:bg-white/10"
          >
            আরও {Math.min(12, filtered.length - visible)} টি গান দেখুন
          </button>
        </div>
      )}
    </div>
  );
}
