"use client";

import Link from "next/link";
import { usePlayer } from "@/components/player/player-provider";
import { PlayAllButton, SongCard } from "@/components/song-card";
import type { Song } from "@/lib/queries";
import { toBn } from "@/lib/format";

export function FavoritesList({ songs }: { songs: Song[] }) {
  const { favorites } = usePlayer();
  const byId = new Map(songs.map((song) => [song.youtubeId, song]));
  const list = favorites.map((id) => byId.get(id)).filter((song): song is Song => Boolean(song));

  if (list.length === 0) {
    return (
      <div className="panel rounded-3xl p-10 text-center">
        <p className="font-display text-xl font-bold">এখনো কোনো গান লাইক করা হয়নি</p>
        <p className="mt-2 text-sm text-white/50">
          যেকোনো গানের হার্ট আইকনে চাপুন — লাইক করা গানগুলো এখানে জমা হবে।
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-brand rounded-full px-5 py-2.5 text-sm font-semibold">
            গান ব্রাউজ করুন
          </Link>
          <Link
            href="/trending"
            className="rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white/80 transition hover:border-white/35"
          >
            ট্রেন্ডিং চার্ট
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <PlayAllButton songs={list} label="লাইক করা গান বাজাও" />
        <span className="chip rounded-full px-4 py-2 text-xs">{toBn(list.length)} টি গান</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((song) => (
          <SongCard key={song.youtubeId} song={song} list={list} />
        ))}
      </div>
    </>
  );
}
