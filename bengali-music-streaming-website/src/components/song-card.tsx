"use client";

import { Thumb } from "@/components/thumb";
import { HeartIcon, PauseIcon, PlayIcon } from "@/components/icons";
import { usePlayer } from "@/components/player/player-provider";
import type { Song } from "@/lib/queries";
import { cn, displayTitle, formatCount, formatDurationBn, moodLabel, toBn } from "@/lib/format";

function LikeButton({
  song,
  className,
  compact = false,
}: {
  song: Song;
  className?: string;
  compact?: boolean;
}) {
  const { favorites, toggleFavorite, likeCounts } = usePlayer();
  const liked = favorites.includes(song.youtubeId);
  const count = likeCounts[song.youtubeId] ?? song.likes;

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        toggleFavorite(song.youtubeId);
      }}
      aria-pressed={liked}
      aria-label={liked ? `${displayTitle(song)}-এর লাইক সরান` : `${displayTitle(song)} লাইক দিন`}
      title={liked ? "লাইক সরান" : "লাইক দিন"}
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded-full border backdrop-blur transition",
        compact ? "h-9 px-2.5 text-[11px]" : "h-9 px-3 text-xs",
        liked
          ? "border-[var(--brand)]/70 bg-[var(--brand)]/25 text-[var(--brand)]"
          : "border-white/15 bg-black/55 text-white/75 hover:border-[var(--brand)]/60 hover:text-white",
        className,
      )}
    >
      <HeartIcon className="h-4 w-4 shrink-0" filled={liked} />
      <span className="tabular-nums">{formatCount(count)}</span>
    </button>
  );
}

export function PlayingBars({ className }: { className?: string }) {
  return (
    <span className={cn("flex h-3 items-end gap-[2px]", className)} aria-hidden="true">
      {[0, 1, 2].map((bar) => (
        <span
          key={bar}
          className="eq-bar w-[3px] rounded-full bg-[var(--brand-2)]"
          style={{ height: "100%", animationDelay: `${bar * 0.16}s` }}
        />
      ))}
    </span>
  );
}

export function SongCard({
  song,
  list,
  rank,
  className,
}: {
  song: Song;
  list?: Song[];
  rank?: number;
  className?: string;
}) {
  const { current, isPlaying, playSong, togglePlay } = usePlayer();
  const isCurrent = current?.youtubeId === song.youtubeId;
  const listForQueue = list ?? [song];

  return (
    <article className={cn("group relative", className)}>
      <LikeButton song={song} className="absolute right-2 top-2 z-10" />
      <button
        type="button"
        onClick={() => {
          if (isCurrent) togglePlay();
          else playSong(song, listForQueue);
        }}
        className="card-hover block w-full text-left"
        aria-label={`${displayTitle(song)} — ${song.artist} বাজাও`}
      >
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <Thumb
            youtubeId={song.youtubeId}
            alt={`${displayTitle(song)} — ${song.artist}`}
            className="h-full w-full transition duration-500 group-hover:scale-[1.06]"
            fallbackLabel={song.title}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-80" />
          {typeof rank === "number" && (
            <span className="font-display absolute left-2 top-2 grid h-8 w-8 place-items-center rounded-xl bg-black/55 text-base font-bold text-white backdrop-blur">
              {toBn(rank)}
            </span>
          )}
          <span className="absolute bottom-2 right-2 rounded-lg bg-black/70 px-1.5 py-0.5 text-[11px] tabular-nums text-white/85 backdrop-blur">
            {formatDurationBn(song.durationSec)}
          </span>
          <span className="absolute inset-0 grid place-items-center">
            <span
              className={cn(
                "grid h-12 w-12 place-items-center rounded-full text-white shadow-xl transition duration-300",
                isCurrent
                  ? "btn-brand scale-100 opacity-100"
                  : "bg-black/55 opacity-0 backdrop-blur group-hover:opacity-100",
              )}
            >
              {isCurrent && isPlaying ? (
                <PauseIcon className="h-5 w-5" />
              ) : (
                <PlayIcon className="h-5 w-5" />
              )}
            </span>
          </span>
        </div>
        <div className="mt-2.5 flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <h3
              className={cn(
                "truncate text-[15px] font-semibold leading-tight",
                isCurrent ? "text-[var(--brand-2)]" : "text-white",
              )}
            >
              {displayTitle(song)}
            </h3>
            <p className="mt-0.5 truncate text-[13px] text-white/50">{song.artist}</p>
          </div>
          {isCurrent && isPlaying && <PlayingBars className="mt-1.5 shrink-0" />}
        </div>
        <p className="mt-1 truncate text-[11px] text-white/35">
          {song.genreName} · {moodLabel(song.mood)} · {formatCount(song.plays)} প্লে
        </p>
      </button>
    </article>
  );
}

export function SongRow({
  song,
  list,
  position,
}: {
  song: Song;
  list?: Song[];
  position?: number;
}) {
  const { current, isPlaying, playSong, togglePlay } = usePlayer();
  const isCurrent = current?.youtubeId === song.youtubeId;
  const listForQueue = list ?? [song];

  return (
    <div
      className={cn(
        "group flex w-full items-center gap-2 rounded-2xl border border-transparent px-2 py-2 transition sm:gap-3 sm:px-3",
        isCurrent ? "border-white/10 bg-white/[0.07]" : "hover:border-white/10 hover:bg-white/[0.05]",
      )}
    >
      <button
        type="button"
        onClick={() => {
          if (isCurrent) togglePlay();
          else playSong(song, listForQueue);
        }}
        className="flex min-w-0 flex-1 items-center gap-3 text-left sm:gap-4"
        aria-label={`${displayTitle(song)} — ${song.artist} বাজাও`}
      >
      <span className="hidden w-6 shrink-0 text-center text-sm tabular-nums text-white/35 sm:block">
        {typeof position === "number" ? (isCurrent ? <PlayingBars className="mx-auto" /> : position) : null}
      </span>
      <span className="relative h-12 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 sm:h-14 sm:w-24">
        <Thumb
          youtubeId={song.youtubeId}
          alt={song.title}
          className="h-full w-full"
          fallbackLabel={song.title}
        />
        <span className="absolute inset-0 grid place-items-center bg-black/45 opacity-0 transition group-hover:opacity-100">
          {isCurrent && isPlaying ? (
            <PauseIcon className="h-4 w-4 text-white" />
          ) : (
            <PlayIcon className="h-4 w-4 text-white" />
          )}
        </span>
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block truncate text-[15px] font-semibold",
            isCurrent ? "text-[var(--brand-2)]" : "text-white",
          )}
        >
          {displayTitle(song)}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-white/50">
          {song.artist}
          {song.album ? ` · ${song.album}` : ""}
        </span>
      </span>
      <span className="hidden shrink-0 rounded-full border border-white/10 px-2.5 py-1 text-[11px] text-white/55 md:block">
        {song.genreName}
      </span>
      <span className="hidden w-24 shrink-0 text-right text-xs tabular-nums text-white/40 lg:block">
        {formatCount(song.plays)} প্লে
      </span>
      <span className="w-12 shrink-0 text-right text-xs tabular-nums text-white/45 sm:w-14">
        {formatDurationBn(song.durationSec)}
      </span>
      </button>
      <LikeButton song={song} compact className="shrink-0" />
    </div>
  );
}

export function PlayAllButton({
  songs,
  label = "সব গান বাজাও",
  className,
}: {
  songs: Song[];
  label?: string;
  className?: string;
}) {
  const { playSong, current, isPlaying, togglePlay } = usePlayer();
  const first = songs[0];
  const currentInList = current ? songs.some((song) => song.youtubeId === current.youtubeId) : false;

  return (
    <button
      type="button"
      disabled={!first}
      onClick={() => {
        if (!first) return;
        if (currentInList) togglePlay();
        else playSong(first, songs);
      }}
      className={cn(
        "btn-brand inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
    >
      {currentInList && isPlaying ? (
        <PauseIcon className="h-4 w-4" />
      ) : (
        <PlayIcon className="h-4 w-4" />
      )}
      {label}
    </button>
  );
}


