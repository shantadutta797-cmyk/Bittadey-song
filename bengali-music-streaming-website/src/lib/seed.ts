import { sql } from "drizzle-orm";
import { db as dbOrNull, isDatabaseConfigured } from "@/db";

// Only dereferenced after ensureDatabaseReady() confirms a database exists;
// in demo mode (no DATABASE_URL) every DB path is skipped before use.
const db = dbOrNull!;
import { genres, songs } from "@/db/schema";
import { GENRES, SONGS } from "@/lib/catalog";

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9\u0980-\u09FF]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function hash(value: string): number {
  let h = 0;
  for (let i = 0; i < value.length; i += 1) {
    h = (h * 31 + value.charCodeAt(i)) % 1_000_003;
  }
  return h;
}

async function createTables() {
  await db.execute(sql`
    create table if not exists genres (
      id serial primary key,
      slug text not null unique,
      name text not null,
      name_en text not null,
      tagline text not null,
      accent_from text not null,
      accent_to text not null,
      sort_order integer not null default 0
    )
  `);
  await db.execute(sql`
    create table if not exists songs (
      id serial primary key,
      youtube_id text not null unique,
      title text not null,
      title_bn text,
      artist text not null,
      artist_slug text not null,
      album text,
      genre_slug text not null,
      mood text not null default 'romantic',
      duration_sec integer not null,
      release_year integer,
      plays integer not null default 0,
      likes integer not null default 0,
      is_trending boolean not null default false,
      is_featured boolean not null default false,
      created_at timestamptz not null default now()
    )
  `);
  await db.execute(sql`create index if not exists songs_genre_slug_idx on songs (genre_slug)`);
  await db.execute(sql`create index if not exists songs_artist_slug_idx on songs (artist_slug)`);
  await db.execute(sql`create index if not exists songs_plays_idx on songs (plays)`);
}

async function seedIfEmpty() {
  const existing = await db.select({ id: songs.id }).from(songs).limit(1);
  if (existing.length > 0) return;

  await db
    .insert(genres)
    .values(
      GENRES.map((genre, index) => ({
        slug: genre.slug,
        name: genre.name,
        nameEn: genre.nameEn,
        tagline: genre.tagline,
        accentFrom: genre.accentFrom,
        accentTo: genre.accentTo,
        sortOrder: index,
      })),
    )
    .onConflictDoNothing();

  await db
    .insert(songs)
    .values(
      SONGS.map((song) => {
        const base = hash(song.youtubeId);
        const plays = 14_000 + (base % 96_000) + (song.trending ? 62_000 : 0);
        const likes = 420 + (base % 3_400) + (song.trending ? 1_800 : 0);
        return {
          youtubeId: song.youtubeId,
          title: song.title,
          titleBn: song.titleBn ?? null,
          artist: song.artist,
          artistSlug: slugify(song.artist),
          album: song.album ?? null,
          genreSlug: song.genreSlug,
          mood: song.mood,
          durationSec: song.durationSec,
          releaseYear: song.year ?? null,
          plays,
          likes,
          isTrending: Boolean(song.trending),
          isFeatured: Boolean(song.featured),
        };
      }),
    )
    .onConflictDoNothing();
}

let bootstrap: Promise<void> | null = null;

/** Makes sure the tables exist and the catalog is loaded (runs once per process). */
export function ensureDatabaseReady(): Promise<void> {
  if (!isDatabaseConfigured) return Promise.resolve();
  if (!bootstrap) {
    bootstrap = (async () => {
      await createTables();
      await seedIfEmpty();
    })().catch((error) => {
      bootstrap = null;
      throw error;
    });
  }
  return bootstrap;
}
