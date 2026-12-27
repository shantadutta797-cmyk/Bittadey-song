"use client";

import { SectionHeading } from "@/components/section-heading";
import { SongCard } from "@/components/song-card";
import type { Song } from "@/lib/queries";

export function SongScroller({
  title,
  eyebrow,
  description,
  songs,
  action,
}: {
  title: string;
  eyebrow?: string;
  description?: string;
  songs: Song[];
  action?: { href: string; label: string };
}) {
  if (songs.length === 0) return null;
  return (
    <section className="mb-12">
      <SectionHeading title={title} eyebrow={eyebrow} description={description} action={action} />
      <div className="hide-scrollbar -mx-1 flex snap-x gap-4 overflow-x-auto px-1 pb-2">
        {songs.map((song) => (
          <div key={song.youtubeId} className="w-[220px] shrink-0 snap-start sm:w-[252px]">
            <SongCard song={song} list={songs} />
          </div>
        ))}
      </div>
    </section>
  );
}
