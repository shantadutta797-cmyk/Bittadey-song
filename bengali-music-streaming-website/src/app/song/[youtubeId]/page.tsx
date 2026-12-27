import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/section-heading";
import { AddToQueueButton, FavoriteButton } from "@/components/song-actions";
import { PlayAllButton, SongCard } from "@/components/song-card";
import { Thumb } from "@/components/thumb";
import {
  displayTitle,
  formatCount,
  formatDurationBn,
  moodLabel,
  toBn,
} from "@/lib/format";
import { getRelatedSongs, getSongByYoutubeId } from "@/lib/queries";
import { SITE_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ youtubeId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { youtubeId } = await params;
  const song = await getSongByYoutubeId(youtubeId);
  if (!song) return { title: "গান পাওয়া যায়নি" };
  return {
    title: `${displayTitle(song)} — ${song.artist}`,
    description: `${displayTitle(song)} (${song.artist}) — ${song.genreName}। এখনই শুনুন ${SITE_NAME}-এ।`,
  };
}

export default async function SongPage({ params }: Params) {
  const { youtubeId } = await params;
  const song = await getSongByYoutubeId(youtubeId);
  if (!song) notFound();

  const related = await getRelatedSongs(song, 8);
  const title = displayTitle(song);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MusicRecording",
    name: title,
    byArtist: { "@type": "MusicGroup", name: song.artist },
    genre: song.genreName,
    inAlbum: song.album ?? undefined,
    duration: `PT${Math.floor(song.durationSec / 60)}M${song.durationSec % 60}S`,
    thumbnailUrl: song.thumbnail,
    datePublished: song.releaseYear ? `${song.releaseYear}` : undefined,
  };

  return (
    <div className="rise-in">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-white/40">
        <Link href="/" className="transition hover:text-white">
          হোম
        </Link>
        <span>/</span>
        <Link href={`/genre/${song.genreSlug}`} className="transition hover:text-white">
          {song.genreName}
        </Link>
        <span>/</span>
        <span className="text-white/70">{title}</span>
      </nav>

      <section className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-start">
        <div className="relative overflow-hidden rounded-[26px] border border-white/10">
          <div className="relative aspect-video">
            <Thumb
              youtubeId={song.youtubeId}
              alt={`${title} — ${song.artist}`}
              className="h-full w-full"
              fallbackLabel={song.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 rounded-lg bg-black/70 px-2 py-1 text-xs tabular-nums text-white/85 backdrop-blur">
              {formatDurationBn(song.durationSec)}
            </span>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-2)]">
            {song.genreName} · {moodLabel(song.mood)}
          </p>
          <h1 className="font-display mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
            {title}
          </h1>
          {song.titleBn && (
            <p className="mt-1 text-sm text-white/45">{song.title}</p>
          )}
          <Link
            href={`/artist/${song.artistSlug}`}
            className="mt-3 inline-block text-base text-white/70 underline-offset-4 transition hover:text-white hover:underline"
          >
            {song.artist}
          </Link>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              { label: "দৈর্ঘ্য", value: formatDurationBn(song.durationSec) },
              { label: "প্লে", value: formatCount(song.plays) },
              { label: "লাইক", value: formatCount(song.likes) },
              { label: "অ্যালবাম", value: song.album ?? "—" },
              { label: "মুক্তি", value: song.releaseYear ? toBn(song.releaseYear) : "—" },
              { label: "জনরা", value: song.genreName },
            ].map((item) => (
              <div key={item.label} className="panel rounded-2xl px-3 py-2.5">
                <dt className="text-[11px] text-white/45">{item.label}</dt>
                <dd className="mt-0.5 truncate text-sm font-semibold text-white/90">{item.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PlayAllButton songs={[song]} label="এখন বাজাও" />
            <FavoriteButton youtubeId={song.youtubeId} initialLikes={song.likes} />
            <AddToQueueButton song={song} />
          </div>

          <p className="mt-5 text-xs leading-relaxed text-white/35">
            গানটি ইউটিউবের অফিসিয়াল স্ট্রিম থেকে সরাসরি বাজানো হয়। {SITE_NAME} কোনো গান হোস্ট করে না।
          </p>
        </div>
      </section>

      <section className="mt-14">
        <SectionHeading
          title="একই ধরনের আরও গান"
          eyebrow="রিলেটেড"
          description={`${song.genreName} জনরার আরও কিছু জনপ্রিয় গান।`}
          action={{ href: `/genre/${song.genreSlug}`, label: `${song.genreName} দেখুন` }}
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {related.map((item) => (
            <SongCard key={item.youtubeId} song={item} list={related} />
          ))}
        </div>
      </section>
    </div>
  );
}
