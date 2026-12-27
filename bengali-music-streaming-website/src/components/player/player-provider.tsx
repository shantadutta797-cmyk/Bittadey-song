"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import type { Song } from "@/lib/queries";

export type RepeatMode = "off" | "one" | "all";

type YTPlayer = {
  loadVideoById: (videoId: string) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  setVolume: (volume: number) => void;
  mute: () => void;
  unMute: () => void;
};

type YTPlayerEvent = { target: YTPlayer; data: number };

type YTNamespace = {
  Player: new (
    element: string | HTMLElement,
    options: {
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: YTPlayerEvent) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
        onError?: (event: YTPlayerEvent) => void;
      };
    },
  ) => YTPlayer;
};

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const STATE_ENDED = 0;
const STATE_PLAYING = 1;
const STATE_PAUSED = 2;
const STATE_BUFFERING = 3;

const FAVORITES_KEY = "dhwani:favorites";
const RECENT_KEY = "dhwani:recent";

type PlayerContextValue = {
  queue: Song[];
  index: number;
  current: Song | null;
  isPlaying: boolean;
  isReady: boolean;
  isBuffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: RepeatMode;
  error: string | null;
  favorites: string[];
  recent: string[];
  likeCounts: Record<string, number>;
  playSong: (song: Song, list?: Song[]) => void;
  togglePlay: () => void;
  next: () => void;
  previous: () => void;
  seek: (seconds: number) => void;
  changeVolume: (value: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleFavorite: (youtubeId: string) => void;
  isFavorite: (youtubeId: string) => boolean;
  addToQueue: (song: Song) => void;
  clearQueue: () => void;
  retry: () => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer must be used inside <PlayerProvider>");
  return value;
}

function readList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Song[]>([]);
  const [index, setIndex] = useState(-1);
  const [current, setCurrent] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(85);
  const [muted, setMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<RepeatMode>("off");
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});

  const playerRef = useRef<YTPlayer | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const pendingRef = useRef<Song | null>(null);
  const queueRef = useRef<Song[]>([]);
  const indexRef = useRef(-1);
  const shuffleRef = useRef(false);
  const repeatRef = useRef<RepeatMode>("off");
  const volumeRef = useRef(85);
  const endedRef = useRef<() => void>(() => {});
  const startingRef = useRef(false);
  const favoritesRef = useRef<string[]>([]);

  useEffect(() => {
    const storedFavorites = readList(FAVORITES_KEY);
    favoritesRef.current = storedFavorites;
    setFavorites(storedFavorites);
    setRecent(readList(RECENT_KEY));
  }, []);

  const pushRecent = useCallback((youtubeId: string) => {
    setRecent((previous) => {
      const next = [youtubeId, ...previous.filter((item) => item !== youtubeId)].slice(0, 12);
      try {
        window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable */
      }
      return next;
    });
  }, []);

  const recordPlay = useCallback((youtubeId: string) => {
    void fetch(`/api/songs/${youtubeId}/play`, { method: "POST" }).catch(() => undefined);
  }, []);

  const startAt = useCallback(
    (list: Song[], targetIndex: number) => {
      const song = list[targetIndex];
      if (!song) return;
      queueRef.current = list;
      indexRef.current = targetIndex;
      setQueue(list);
      setIndex(targetIndex);
      setCurrent(song);
      setCurrentTime(0);
      setDuration(song.durationSec);
      setError(null);
      setIsBuffering(true);
      pushRecent(song.youtubeId);
      recordPlay(song.youtubeId);
      const player = playerRef.current;
      if (player) {
        try {
          player.loadVideoById(song.youtubeId);
          setIsPlaying(true);
        } catch {
          pendingRef.current = song;
        }
      } else {
        pendingRef.current = song;
        setIsPlaying(true);
      }
    },
    [pushRecent, recordPlay],
  );

  const handleReady = useCallback((event: YTPlayerEvent) => {
    const player = event.target;
    playerRef.current = player;
    setIsReady(true);
    try {
      player.setVolume(volumeRef.current);
      if (volumeRef.current === 0) player.mute();
    } catch {
      /* ignore */
    }
    const pending = pendingRef.current;
    if (pending) {
      pendingRef.current = null;
      try {
        player.loadVideoById(pending.youtubeId);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const handleStateChange = useCallback((event: YTPlayerEvent) => {
    const state = event.data;
    if (state === STATE_PLAYING) {
      setIsPlaying(true);
      setIsBuffering(false);
      setError(null);
    } else if (state === STATE_PAUSED) {
      setIsPlaying(false);
      setIsBuffering(false);
    } else if (state === STATE_BUFFERING) {
      setIsBuffering(true);
    } else if (state === STATE_ENDED) {
      endedRef.current();
    }
  }, []);

  const handleError = useCallback((event: YTPlayerEvent) => {
    setIsPlaying(false);
    setIsBuffering(false);
    const code = event.data;
    if (code === 100) setError("এই গানটি খুঁজে পাওয়া যাচ্ছে না। অন্য গান বাছাই করুন।");
    else if (code === 101 || code === 150) setError("এই গানটি এখানে বাজানো যায় না। অন্য গান বাছাই করুন।");
    else setError("প্লেয়ারে সাময়িক সমস্যা হচ্ছে। আবার চেষ্টা করুন।");
  }, []);

  // Load the YouTube IFrame API and mount the (invisible) player once.
  useEffect(() => {
    let cancelled = false;

    const createPlayer = () => {
      if (cancelled || playerRef.current) return;
      const host = hostRef.current;
      const yt = window.YT;
      if (!host || !yt?.Player) return;
      const mount = document.createElement("div");
      mount.id = "dhwani-yt-player";
      host.appendChild(mount);
      playerRef.current = new yt.Player(mount, {
        width: "320",
        height: "180",
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
          fs: 0,
        },
        events: {
          onReady: handleReady,
          onStateChange: handleStateChange,
          onError: handleError,
        },
      });
    };

    const waitForApi = (tries: number) => {
      if (cancelled) return;
      if (playerRef.current) return;
      if (window.YT?.Player && hostRef.current) {
        createPlayer();
        return;
      }
      if (tries > 90) return;
      window.setTimeout(() => waitForApi(tries + 1), 200);
    };

    if (!document.getElementById("dhwani-yt-api")) {
      const script = document.createElement("script");
      script.id = "dhwani-yt-api";
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }

    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      waitForApi(0);
    };
    waitForApi(0);

    return () => {
      cancelled = true;
    };
  }, [handleError, handleReady, handleStateChange]);

  const findNextIndex = useCallback((direction: 1 | -1, fromEnded: boolean): number => {
    const list = queueRef.current;
    const currentIndex = indexRef.current;
    if (list.length === 0) return -1;
    if (direction === 1 && shuffleRef.current && list.length > 1) {
      let candidate = currentIndex;
      for (let attempt = 0; attempt < 10 && candidate === currentIndex; attempt += 1) {
        candidate = Math.floor(Math.random() * list.length);
      }
      return candidate;
    }
    let nextIndex = currentIndex + direction;
    if (nextIndex >= list.length) {
      if (fromEnded && repeatRef.current === "off") return -1;
      nextIndex = 0;
    }
    if (nextIndex < 0) {
      if (fromEnded) return -1;
      nextIndex = list.length - 1;
    }
    return nextIndex;
  }, []);

  const goNext = useCallback(
    (fromEnded: boolean) => {
      const list = queueRef.current;
      if (list.length === 0) return;
      if (fromEnded && repeatRef.current === "one" && indexRef.current >= 0) {
        const player = playerRef.current;
        if (player) {
          try {
            player.seekTo(0, true);
            player.playVideo();
          } catch {
            /* ignore */
          }
        }
        return;
      }
      const nextIndex = findNextIndex(1, fromEnded);
      if (nextIndex < 0) {
        setIsPlaying(false);
        return;
      }
      startAt(list, nextIndex);
    },
    [findNextIndex, startAt],
  );

  useEffect(() => {
    endedRef.current = () => goNext(true);
  }, [goNext]);

  // Track playback progress while playing.
  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      try {
        const time = player.getCurrentTime();
        const total = player.getDuration();
        if (Number.isFinite(time) && time >= 0) setCurrentTime(time);
        if (Number.isFinite(total) && total > 0) setDuration(total);
      } catch {
        /* ignore */
      }
    }, 400);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const playSong = useCallback(
    (song: Song, list?: Song[]) => {
      const nextList = list && list.length > 0 ? list : [song];
      const found = nextList.findIndex((item) => item.youtubeId === song.youtubeId);
      startAt(nextList, found >= 0 ? found : 0);
    },
    [startAt],
  );

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!current) {
      const list = queueRef.current;
      if (list.length > 0) startAt(list, Math.max(0, indexRef.current));
      return;
    }
    if (!player) {
      pendingRef.current = current;
      setIsPlaying(true);
      return;
    }
    try {
      if (isPlaying) {
        player.pauseVideo();
        setIsPlaying(false);
      } else {
        player.playVideo();
        setIsPlaying(true);
      }
    } catch {
      setError("প্লেয়ারে সমস্যা হচ্ছে। আবার চেষ্টা করুন।");
    }
  }, [current, isPlaying, startAt]);

  const next = useCallback(() => goNext(false), [goNext]);

  const previous = useCallback(() => {
    const player = playerRef.current;
    if (currentTime > 3 && player) {
      try {
        player.seekTo(0, true);
        setCurrentTime(0);
        return;
      } catch {
        /* ignore */
      }
    }
    const list = queueRef.current;
    if (list.length === 0) return;
    const previousIndex = findNextIndex(-1, false);
    if (previousIndex >= 0) startAt(list, previousIndex);
  }, [currentTime, findNextIndex, startAt]);

  const seek = useCallback((seconds: number) => {
    setCurrentTime(seconds);
    const player = playerRef.current;
    if (!player) return;
    try {
      player.seekTo(seconds, true);
    } catch {
      /* ignore */
    }
  }, []);

  const changeVolume = useCallback((value: number) => {
    const clamped = Math.min(100, Math.max(0, Math.round(value)));
    volumeRef.current = clamped;
    setVolume(clamped);
    setMuted(clamped === 0);
    const player = playerRef.current;
    if (!player) return;
    try {
      player.setVolume(clamped);
      if (clamped === 0) player.mute();
      else player.unMute();
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    setMuted((previousMuted) => {
      const nextMuted = !previousMuted;
      if (player) {
        try {
          if (nextMuted) player.mute();
          else {
            player.setVolume(volumeRef.current || 60);
            player.unMute();
          }
        } catch {
          /* ignore */
        }
      }
      return nextMuted;
    });
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((value) => {
      shuffleRef.current = !value;
      return !value;
    });
  }, []);

  const cycleRepeat = useCallback(() => {
    setRepeat((value) => {
      const order: RepeatMode[] = ["off", "all", "one"];
      const nextMode = order[(order.indexOf(value) + 1) % order.length];
      repeatRef.current = nextMode;
      return nextMode;
    });
  }, []);

  const toggleFavorite = useCallback((youtubeId: string) => {
    const exists = favoritesRef.current.includes(youtubeId);
    const nextList = exists
      ? favoritesRef.current.filter((item) => item !== youtubeId)
      : [youtubeId, ...favoritesRef.current];
    favoritesRef.current = nextList;
    setFavorites(nextList);
    try {
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(nextList));
    } catch {
      /* ignore */
    }

    void fetch(`/api/songs/${youtubeId}/like`, { method: exists ? "DELETE" : "POST" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { likes?: unknown } | null) => {
        if (data && typeof data.likes === "number") {
          setLikeCounts((previous) => ({ ...previous, [youtubeId]: data.likes as number }));
        }
      })
      .catch(() => undefined);
  }, []);

  const isFavorite = useCallback(
    (youtubeId: string) => favorites.includes(youtubeId),
    [favorites],
  );

  const addToQueue = useCallback(
    (song: Song) => {
      const list = queueRef.current;
      if (list.some((item) => item.youtubeId === song.youtubeId)) return;
      const nextList = [...list, song];
      queueRef.current = nextList;
      setQueue(nextList);
      if (!current && !startingRef.current) {
        startingRef.current = true;
        startAt(nextList, nextList.length - 1);
        startingRef.current = false;
      }
    },
    [current, startAt],
  );

  const clearQueue = useCallback(() => {
    const keep = current ? [current] : [];
    queueRef.current = keep;
    indexRef.current = current ? 0 : -1;
    setQueue(keep);
    setIndex(current ? 0 : -1);
  }, [current]);

  const retry = useCallback(() => {
    const player = playerRef.current;
    if (!current || !player) return;
    setError(null);
    try {
      player.loadVideoById(current.youtubeId);
      setIsPlaying(true);
    } catch {
      setError("প্লেয়ার এখনো তৈরি হয়নি, একটু পরে চেষ্টা করুন।");
    }
  }, [current]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      queue,
      index,
      current,
      isPlaying,
      isReady,
      isBuffering,
      currentTime,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      error,
      favorites,
      recent,
      likeCounts,
      playSong,
      togglePlay,
      next,
      previous,
      seek,
      changeVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleFavorite,
      isFavorite,
      addToQueue,
      clearQueue,
      retry,
    }),
    [
      queue,
      index,
      current,
      isPlaying,
      isReady,
      isBuffering,
      currentTime,
      duration,
      volume,
      muted,
      shuffle,
      repeat,
      error,
      favorites,
      recent,
      likeCounts,
      playSong,
      togglePlay,
      next,
      previous,
      seek,
      changeVolume,
      toggleMute,
      toggleShuffle,
      cycleRepeat,
      toggleFavorite,
      isFavorite,
      addToQueue,
      clearQueue,
      retry,
    ],
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <div
        ref={hostRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          left: 0,
          bottom: 0,
          width: 1,
          height: 1,
          overflow: "hidden",
          opacity: 0,
          pointerEvents: "none",
          zIndex: -1,
        }}
      />
    </PlayerContext.Provider>
  );
}
