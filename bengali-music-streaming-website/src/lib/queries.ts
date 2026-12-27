import { desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { genres, songs } from "@/db/schema";
import { ensureDatabaseReady, slugify } from "@/lib/seed";

export type Song = {
  id: number;
  youtubeId: string;
  title: string;
  titleBn: string | null;
  artist: string;
  artistSlug: string;
  album: string | null;
  genreSlug: string;
  genreName: string;
  mood: string;
  durationSec: number;
  releaseYear: number | null;
  plays: number;
  likes: number;
  isTrending: boolean;
  isFeatured: boolean;
  thumbnail: string;
};

export type Genre = {
  slug: string;
  name: string;
  nameEn: string;
  tagline: string;
  accentFrom: string;
  accentTo: string;
  songCount: number;
};

export type Artist = {
  slug: string;
  name: string;
  songCount: number;
  plays: number;
  genres: string[];
};

export function thumbUrl(youtubeId: string) {
  return `https://i.ytimg.com/vi/${youtubeId}/hq720.jpg`;
}

type GenreLookup = Map<string, { name: string; from: string; to: string }>;

function toSong(
  row: typeof songs.$inferSelect,
  lookup: GenreLookup,
): Song {
  const genre = lookup.get(row.genreSlug);
  return {
    id: row.id,
    youtubeId: row.youtubeId,
    title: row.title,
    titleBn: row.titleBn,
    artist: row.artist,
    artistSlug: row.artistSlug,
    album: row.album,
    genreSlug: row.genreSlug,
    genreName: genre?.name ?? row.genreSlug,
    mood: row.mood,
    durationSec: row.durationSec,
    releaseYear: row.releaseYear,
    plays: row.plays,
    likes: row.likes,
    isTrending: row.isTrending,
    isFeatured: row.isFeatured,
    thumbnail: thumbUrl(row.youtubeId),
  };
}

async function genreLookup(): Promise<GenreLookup> {
  const rows = await db
    .select({
      slug: genres.slug,
      name: genres.name,
      from: genres.accentFrom,
      to: genres.accentTo,
    })
    .from(genres);
  return new Map(rows.map((row) => [row.slug, { name: row.name, from: row.from, to: row.to }]));
}

export async function getAllSongs(): Promise<Song[]> {
  await ensureDatabaseReady();
  const [lookup, rows] = await Promise.all([
    genreLookup(),
    db.select().from(songs).orderBy(desc(songs.plays)).limit(500),
  ]);
  return rows.map((row) => toSong(row, lookup));
}

export async function getGenres(): Promise<Genre[]> {
  await ensureDatabaseReady();
  const rows = await db
    .select({
      slug: genres.slug,
      name: genres.name,
      nameEn: genres.nameEn,
      tagline: genres.tagline,
      accentFrom: genres.accentFrom,
      accentTo: genres.accentTo,
      songCount: sql<number>`count(${songs.id})::int`,
    })
    .from(genres)
    .leftJoin(songs, eq(songs.genreSlug, genres.slug))
    .groupBy(genres.id)
    .orderBy(genres.sortOrder);
  return rows;
}

export async function getTrending(limit = 12): Promise<Song[]> {
  await ensureDatabaseReady();
  const lookup = await genreLookup();
  const rows = await db
    .select()
    .from(songs)
    .orderBy(desc(songs.isTrending), desc(songs.plays))
    .limit(limit);
  return rows.map((row) => toSong(row, lookup));
}

export async function getSongsByGenre(genreSlug: string): Promise<Song[]> {
  await ensureDatabaseReady();
  const lookup = await genreLookup();
  const rows = await db
    .select()
    .from(songs)
    .where(eq(songs.genreSlug, genreSlug))
    .orderBy(desc(songs.plays));
  return rows.map((row) => toSong(row, lookup));
}

export async function getGenre(genreSlug: string): Promise<Genre | null> {
  await ensureDatabaseReady();
  const rows = await db
    .select({
      slug: genres.slug,
      name: genres.name,
      nameEn: genres.nameEn,
      tagline: genres.tagline,
      accentFrom: genres.accentFrom,
      accentTo: genres.accentTo,
      songCount: sql<number>`count(${songs.id})::int`,
    })
    .from(genres)
    .leftJoin(songs, eq(songs.genreSlug, genres.slug))
    .where(eq(genres.slug, genreSlug))
    .groupBy(genres.id)
    .limit(1);
  return rows[0] ?? null;
}

export async function getSongByYoutubeId(youtubeId: string): Promise<Song | null> {
  await ensureDatabaseReady();
  const lookup = await genreLookup();
  const rows = await db
    .select()
    .from(songs)
    .where(eq(songs.youtubeId, youtubeId))
    .limit(1);
  return rows[0] ? toSong(rows[0], lookup) : null;
}

export async function getRelatedSongs(song: Song, limit = 8): Promise<Song[]> {
  const pool = await getSongsByGenre(song.genreSlug);
  const sameGenre = pool.filter((item) => item.youtubeId !== song.youtubeId);
  if (sameGenre.length >= limit) return sameGenre.slice(0, limit);
  const all = await getAllSongs();
  const extra = all.filter(
    (item) =>
      item.youtubeId !== song.youtubeId &&
      !sameGenre.some((same) => same.youtubeId === item.youtubeId),
  );
  return [...sameGenre, ...extra].slice(0, limit);
}

export async function getArtist(artistSlug: string): Promise<{ artist: Artist; songs: Song[] } | null> {
  const all = await getAllSongs();
  const artistSongs = all.filter((song) => song.artistSlug === artistSlug);
  if (artistSongs.length === 0) return null;
  const artist: Artist = {
    slug: artistSlug,
    name: artistSongs[0].artist,
    songCount: artistSongs.length,
    plays: artistSongs.reduce((total, song) => total + song.plays, 0),
    genres: Array.from(new Set(artistSongs.map((song) => song.genreName))),
  };
  return { artist, songs: artistSongs };
}

export async function getArtists(limit = 18): Promise<Artist[]> {
  const all = await getAllSongs();
  const map = new Map<string, Artist>();
  for (const song of all) {
    const current = map.get(song.artistSlug);
    if (current) {
      current.songCount += 1;
      current.plays += song.plays;
      if (!current.genres.includes(song.genreName)) current.genres.push(song.genreName);
    } else {
      map.set(song.artistSlug, {
        slug: song.artistSlug,
        name: song.artist,
        songCount: 1,
        plays: song.plays,
        genres: [song.genreName],
      });
    }
  }
  return Array.from(map.values())
    .sort((a, b) => b.plays - a.plays)
    .slice(0, limit);
}

export async function searchSongs(query: string, limit = 40): Promise<Song[]> {
  await ensureDatabaseReady();
  const term = `%${query.trim()}%`;
  if (!query.trim()) return [];
  const lookup = await genreLookup();
  const rows = await db
    .select()
    .from(songs)
    .where(
      or(
        ilike(songs.title, term),
        ilike(songs.titleBn, term),
        ilike(songs.artist, term),
        ilike(songs.album, term),
      ),
    )
    .orderBy(desc(songs.plays))
    .limit(limit);
  return rows.map((row) => toSong(row, lookup));
}

export async function getStats() {
  const all = await getAllSongs();
  const artists = new Set(all.map((song) => song.artistSlug));
  const genreSet = new Set(all.map((song) => song.genreSlug));
  return {
    songs: all.length,
    artists: artists.size,
    genres: genreSet.size,
    plays: all.reduce((total, song) => total + song.plays, 0),
  };
}

export async function incrementPlays(youtubeId: string): Promise<number | null> {
  await ensureDatabaseReady();
  const rows = await db
    .update(songs)
    .set({ plays: sql`${songs.plays} + 1` })
    .where(eq(songs.youtubeId, youtubeId))
    .returning({ plays: songs.plays });
  return rows[0]?.plays ?? null;
}

export async function incrementLikes(youtubeId: string): Promise<number | null> {
  await ensureDatabaseReady();
  const rows = await db
    .update(songs)
    .set({ likes: sql`${songs.likes} + 1` })
    .where(eq(songs.youtubeId, youtubeId))
    .returning({ likes: songs.likes });
  return rows[0]?.likes ?? null;
}

export async function decrementLikes(youtubeId: string): Promise<number | null> {
  await ensureDatabaseReady();
  const rows = await db
    .update(songs)
    .set({ likes: sql`greatest(${songs.likes} - 1, 0)` })
    .where(eq(songs.youtubeId, youtubeId))
    .returning({ likes: songs.likes });
  return rows[0]?.likes ?? null;
}

export { slugify };
