"use client";

import { useState } from "react";
import { Thumb } from "@/components/thumb";
import {
  CloseIcon,
  HeartIcon,
  MuteIcon,
  NextIcon,
  PauseIcon,
  PlayIcon,
  PrevIcon,
  QueueIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShuffleIcon,
  SpinnerIcon,
  VolumeIcon,
} from "@/components/icons";
import { usePlayer } from "@/components/player/player-provider";
import { cn, displayTitle, formatCount, formatDurationBn } from "@/lib/format";

function Progress({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { currentTime, duration, current, seek, isPlaying, isBuffering } = usePlayer();
  const total = duration || current?.durationSec || 0;
  const percent = total > 0 ? Math.min(100, Math.max(0, (currentTime / total) * 100)) : 0;

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {!compact && (
        <span className="w-10 shrink-0 text-right text-[11px] tabular-nums text-white/45">
          {formatDurationBn(currentTime)}
        </span>
      )}
      <div className="relative flex-1">
        <input
          type="range"
          aria-label="গানের সময়"
          min={0}
          max={Math.max(1, Math.floor(total))}
          step={1}
          value={Math.min(Math.floor(currentTime), Math.max(1, Math.floor(total)))}
          onChange={(event) => seek(Number(event.target.value))}
          disabled={!current}
          className="range-brand"
          style={{ ["--fill" as string]: `${percent}%` }}
        />
        {isBuffering && isPlaying && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center">
            <SpinnerIcon className="h-3 w-3 animate-spin text-[var(--brand-2)]" />
          </span>
        )}
      </div>
      {!compact && (
        <span className="w-10 shrink-0 text-[11px] tabular-nums text-white/45">
          {formatDurationBn(total)}
        </span>
      )}
    </div>
  );
}

function QueuePanel({ onClose }: { onClose: () => void }) {
  const { queue, index, playSong, clearQueue, current } = usePlayer();

  return (
    <div className="absolute inset-x-0 bottom-full mx-auto mb-2 w-full px-2 sm:px-4">
      <div className="panel-strong mx-auto max-w-6xl overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div>
            <p className="text-sm font-semibold">প্লে-তালিকা</p>
            <p className="text-xs text-white/45">{queue.length} টি গান · {current ? "চলছে" : "নির্বাচন করুন"}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={clearQueue}
              className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/65 transition hover:border-white/30 hover:text-white"
            >
              তালিকা খালি করুন
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="বন্ধ করুন"
              className="rounded-full border border-white/10 p-1.5 text-white/65 transition hover:border-white/30 hover:text-white"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="thin-scroll max-h-[46vh] overflow-y-auto p-2">
          {queue.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-white/45">
              এখনো কোনো গান তালিকায় নেই। যেকোনো গান কার্ডে ক্লিক করুন।
            </p>
          ) : (
            <ul className="space-y-1">
              {queue.map((song, songIndex) => {
                const active = songIndex === index;
                return (
                  <li key={`${song.youtubeId}-${songIndex}`}>
                    <button
                      type="button"
                      onClick={() => playSong(song, queue)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition",
                        active ? "bg-white/10" : "hover:bg-white/5",
                      )}
                    >
                      <span className="w-5 shrink-0 text-center text-xs tabular-nums text-white/40">
                        {active ? "▶" : songIndex + 1}
                      </span>
                      <span className="relative h-10 w-16 shrink-0 overflow-hidden rounded-lg">
                        <Thumb
                          youtubeId={song.youtubeId}
                          alt={song.title}
                          className="h-full w-full"
                          fallbackLabel={song.title}
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block truncate text-sm font-medium",
                            active ? "text-[var(--brand-2)]" : "text-white/90",
                          )}
                        >
                          {displayTitle(song)}
                        </span>
                        <span className="block truncate text-xs text-white/45">{song.artist}</span>
                      </span>
                      <span className="shrink-0 text-xs tabular-nums text-white/40">
                        {formatDurationBn(song.durationSec)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export function PlayerBar() {
  const {
    current,
    isPlaying,
    isBuffering,
    togglePlay,
    next,
    previous,
    shuffle,
    repeat,
    toggleShuffle,
    cycleRepeat,
    volume,
    muted,
    changeVolume,
    toggleMute,
    favorites,
    toggleFavorite,
    likeCounts,
    error,
    retry,
    queue,
  } = usePlayer();
  const [queueOpen, setQueueOpen] = useState(false);
  const isLiked = current ? favorites.includes(current.youtubeId) : false;
  const likeCount = current ? (likeCounts[current.youtubeId] ?? current.likes) : 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-2 pb-2 sm:px-4 sm:pb-4">
      {queueOpen && <QueuePanel onClose={() => setQueueOpen(false)} />}
      <div className="panel-strong mx-auto max-w-6xl rounded-2xl px-3 py-2.5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] sm:px-4 sm:py-3">
        <Progress className="mb-2 sm:hidden" compact />
        <div className="flex items-center gap-3 sm:gap-5">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl sm:h-14 sm:w-14">
              {current ? (
                <Thumb
                  youtubeId={current.youtubeId}
                  alt={current.title}
                  className="h-full w-full"
                  fallbackLabel={current.title}
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--brand)] to-[var(--brand-2)] text-lg font-bold">
                  ♪
                </span>
              )}
            </span>
            <div className="min-w-0">
              {current ? (
                <>
                  <p className="truncate text-sm font-semibold sm:text-base">{displayTitle(current)}</p>
                  <p className="truncate text-xs text-white/50 sm:text-[13px]">
                    {current.artist}
                    <span className="hidden sm:inline"> · {current.genreName}</span>
                  </p>
                </>
              ) : (
                <>
                  <p className="truncate text-sm font-semibold">গান বাজছে না</p>
                  <p className="truncate text-xs text-white/45">নিচের যেকোনো গানে ক্লিক করুন</p>
                </>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={toggleShuffle}
                aria-label="শাফল"
                aria-pressed={shuffle}
                className={cn(
                  "hidden rounded-full p-2 transition sm:block",
                  shuffle ? "text-[var(--brand-2)]" : "text-white/45 hover:text-white",
                )}
              >
                <ShuffleIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={previous}
                aria-label="আগের গান"
                className="rounded-full p-2 text-white/70 transition hover:text-white disabled:opacity-30"
                disabled={!current}
              >
                <PrevIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "বিরতি" : "বাজাও"}
                className="btn-brand grid h-11 w-11 place-items-center rounded-full sm:h-12 sm:w-12"
              >
                {isPlaying ? <PauseIcon className="h-5 w-5" /> : <PlayIcon className="h-5 w-5" />}
              </button>
              <button
                type="button"
                onClick={next}
                aria-label="পরের গান"
                className="rounded-full p-2 text-white/70 transition hover:text-white disabled:opacity-30"
                disabled={!current}
              >
                <NextIcon className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={cycleRepeat}
                aria-label="রিপিট"
                className={cn(
                  "hidden rounded-full p-2 transition sm:block",
                  repeat === "off" ? "text-white/45 hover:text-white" : "text-[var(--brand-2)]",
                )}
              >
                {repeat === "one" ? (
                  <RepeatOneIcon className="h-4 w-4" />
                ) : (
                  <RepeatIcon className="h-4 w-4" />
                )}
              </button>
            </div>
            <Progress className="hidden w-[min(42vw,420px)] sm:flex" />
          </div>

          <div className="flex flex-1 items-center justify-end gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => current && toggleFavorite(current.youtubeId)}
              aria-label={isLiked ? "লাইক সরান" : "লাইক দিন"}
              title={isLiked ? "লাইক সরান" : "লাইক দিন"}
              disabled={!current}
              className={cn(
                "inline-flex items-center gap-1 rounded-full p-2 transition disabled:opacity-30",
                isLiked ? "text-[var(--brand)]" : "text-white/50 hover:text-white",
              )}
            >
              <HeartIcon className="h-5 w-5" filled={isLiked} />
              <span className="hidden text-[11px] tabular-nums md:inline">
                {formatCount(likeCount)}
              </span>
            </button>
            <div className="hidden items-center gap-2 lg:flex">
              <button
                type="button"
                onClick={toggleMute}
                aria-label="মিউট"
                className="rounded-full p-2 text-white/50 transition hover:text-white"
              >
                {muted || volume === 0 ? (
                  <MuteIcon className="h-5 w-5" />
                ) : (
                  <VolumeIcon className="h-5 w-5" />
                )}
              </button>
              <input
                type="range"
                aria-label="ভলিউম"
                min={0}
                max={100}
                value={muted ? 0 : volume}
                onChange={(event) => changeVolume(Number(event.target.value))}
                className="range-brand w-24"
                style={{ ["--fill" as string]: `${muted ? 0 : volume}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => setQueueOpen((open) => !open)}
              aria-label="প্লে-তালিকা"
              aria-expanded={queueOpen}
              className={cn(
                "relative rounded-full p-2 transition",
                queueOpen ? "text-[var(--brand-2)]" : "text-white/55 hover:text-white",
              )}
            >
              <QueueIcon className="h-5 w-5" />
              {queue.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[var(--brand)] px-1 text-[10px] font-bold text-white">
                  {queue.length}
                </span>
              )}
            </button>
          </div>
        </div>
        {error && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-100">
            <span>{error}</span>
            <button
              type="button"
              onClick={retry}
              className="rounded-full border border-rose-200/30 px-3 py-1 font-medium transition hover:bg-rose-200/10"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
