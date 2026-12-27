"use client";

import { usePlayer } from "@/components/player/player-provider";
import { SongScroller } from "@/components/song-scroller";
import type { Song } from "@/lib/queries";

/** Client-side rows built from the listener's own favourites / history. */
export function PersonalRows({ songs }: { songs: Song[] }) {
  const { favorites, recent } = usePlayer();
  const byId = new Map(songs.map((song) => [song.youtubeId, song]));

  const favoriteSongs = favorites
    .map((id) => byId.get(id))
    .filter((song): song is Song => Boolean(song));
  const recentSongs = recent
    .map((id) => byId.get(id))
    .filter((song): song is Song => Boolean(song));

  if (favoriteSongs.length === 0 && recentSongs.length === 0) return null;

  return (
    <>
      {recentSongs.length > 0 && (
        <SongScroller
          title="সম্প্রতি যা শুনেছেন"
          eyebrow="আপনার জন্য"
          description="আপনার ব্রাউজারে সংরক্ষিত শেষ কয়েকটি গান।"
          songs={recentSongs}
        />
      )}
      {favoriteSongs.length > 0 && (
        <SongScroller
          title="আপনার লাইক করা গান"
          eyebrow="আপনার লাইক"
          description="হার্ট আইকনে চিহ্নিত করা গানগুলো এখানে থাকবে।"
          songs={favoriteSongs}
          action={{ href: "/favorites", label: "সব লাইক করা গান" }}
        />
      )}
    </>
  );
}
