import type { MetadataRoute } from "next";
import { getArtists, getAllSongs, getGenres } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/trending`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/search`, changeFrequency: "weekly", priority: 0.4 },
  ];

  try {
    const [songs, genres, artists] = await Promise.all([
      getAllSongs(),
      getGenres(),
      getArtists(60),
    ]);

    for (const genre of genres) {
      entries.push({ url: `${base}/genre/${genre.slug}`, changeFrequency: "weekly", priority: 0.8 });
    }
    for (const artist of artists) {
      entries.push({ url: `${base}/artist/${artist.slug}`, changeFrequency: "weekly", priority: 0.6 });
    }
    for (const song of songs) {
      entries.push({ url: `${base}/song/${song.youtubeId}`, changeFrequency: "monthly", priority: 0.7 });
    }
  } catch {
    /* database unavailable — still return the static routes */
  }

  return entries;
}
