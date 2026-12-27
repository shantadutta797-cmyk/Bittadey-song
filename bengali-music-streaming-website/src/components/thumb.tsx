"use client";

/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import { cn } from "@/lib/format";

type ThumbProps = {
  youtubeId: string;
  alt: string;
  className?: string;
  sizes?: string;
  fallbackLabel?: string;
};

/**
 * Loads the real YouTube thumbnail for a song and walks down the available
 * resolutions. If every source fails (offline preview, deleted video) it falls
 * back to a branded gradient tile so the layout never breaks.
 */
export function Thumb({ youtubeId, alt, className, fallbackLabel }: ThumbProps) {
  const sources = [
    `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${youtubeId}/hq720.jpg`,
    `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
  ];
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const src = sources[attempt];

  if (attempt >= sources.length) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-gradient-to-br from-[#ff2d6f]/70 via-[#7c3aed]/60 to-[#0ea5e9]/60 text-white",
          className,
        )}
        aria-label={alt}
      >
        <span className="font-display text-2xl font-bold opacity-90">
          {(fallbackLabel ?? alt).trim().charAt(0) || "♪"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      draggable={false}
      onLoad={(event) => {
        // YouTube serves a tiny 120px placeholder when maxres art is missing.
        if (event.currentTarget.naturalWidth > 0 && event.currentTarget.naturalWidth < 320) {
          setAttempt((value) => value + 1);
          return;
        }
        setLoaded(true);
      }}
      onError={() => {
        setLoaded(false);
        setAttempt((value) => value + 1);
      }}
      className={cn(
        "bg-white/5 object-cover transition-opacity duration-500",
        loaded ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}
