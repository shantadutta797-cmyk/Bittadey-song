"use client";

import { useState } from "react";
import { HeartIcon, QueueIcon } from "@/components/icons";
import { usePlayer } from "@/components/player/player-provider";
import type { Song } from "@/lib/queries";
import { cn } from "@/lib/format";

export function FavoriteButton({
  youtubeId,
  initialLikes,
}: {
  youtubeId: string;
  initialLikes?: number;
}) {
  const { isFavorite, toggleFavorite, likeCounts } = usePlayer();
  const liked = isFavorite(youtubeId);
  const count = likeCounts[youtubeId] ?? initialLikes;
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(youtubeId)}
      aria-pressed={liked}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
        liked
          ? "border-[var(--brand)]/60 bg-[var(--brand)]/15 text-[var(--brand)]"
          : "border-white/15 bg-white/5 text-white/75 hover:border-white/35 hover:text-white",
      )}
    >
      <HeartIcon className="h-4 w-4" filled={liked} />
      {liked ? "লাইক দেওয়া হয়েছে" : "লাইক দিন"}
      {typeof count === "number" && <span className="tabular-nums">· {count}</span>}
    </button>
  );
}

export function AddToQueueButton({ song }: { song: Song }) {
  const { addToQueue, queue } = usePlayer();
  const [justAdded, setJustAdded] = useState(false);
  const inQueue = queue.some((item) => item.youtubeId === song.youtubeId);

  return (
    <button
      type="button"
      onClick={() => {
        addToQueue(song);
        setJustAdded(true);
        window.setTimeout(() => setJustAdded(false), 1600);
      }}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition",
        inQueue || justAdded
          ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-300"
          : "border-white/15 bg-white/5 text-white/75 hover:border-white/35 hover:text-white",
      )}
    >
      <QueueIcon className="h-4 w-4" />
      {inQueue || justAdded ? "প্লে-তালিকায় আছে" : "প্লে-তালিকায় যোগ করুন"}
    </button>
  );
}
