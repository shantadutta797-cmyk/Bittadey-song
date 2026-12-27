import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const genres = pgTable("genres", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  nameEn: text("name_en").notNull(),
  tagline: text("tagline").notNull(),
  accentFrom: text("accent_from").notNull(),
  accentTo: text("accent_to").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const songs = pgTable(
  "songs",
  {
    id: serial("id").primaryKey(),
    youtubeId: text("youtube_id").notNull().unique(),
    title: text("title").notNull(),
    titleBn: text("title_bn"),
    artist: text("artist").notNull(),
    artistSlug: text("artist_slug").notNull(),
    album: text("album"),
    genreSlug: text("genre_slug").notNull(),
    mood: text("mood").notNull().default("romantic"),
    durationSec: integer("duration_sec").notNull(),
    releaseYear: integer("release_year"),
    plays: integer("plays").notNull().default(0),
    likes: integer("likes").notNull().default(0),
    isTrending: boolean("is_trending").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("songs_genre_slug_idx").on(table.genreSlug),
    index("songs_artist_slug_idx").on(table.artistSlug),
    index("songs_plays_idx").on(table.plays),
  ],
);

export type GenreRow = typeof genres.$inferSelect;
export type SongRow = typeof songs.$inferSelect;
