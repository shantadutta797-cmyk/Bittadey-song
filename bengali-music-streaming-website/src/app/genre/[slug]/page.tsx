import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/section-heading";
import { PlayAllButton, SongRow } from "@/components/song-card";
import { SongBrowser } from "@/components/song-browser";
import { formatCount, toBn } from "@/lib/format";
import { getAllSongs, getGenre, getGenres, getSongsByGenre } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const genre = await getGenre(slug);
  if (!genre) return { title: "জনরা পাওয়া যায়নি" };
  return {
    title: `${genre.name} — ${genre.nameEn} গান`,
    description: `${genre.tagline}। ${genre.name} জনরার সব গান এক জায়গায়, ক্লিক করলেই বাজবে।`,
  };
}

export default async function GenrePage({ params }: Params) {
  const { slug } = await params;
  const genre = await getGenre(slug);
  if (!genre) notFound();

  const [songs, allSongs, genres] = await Promise.all([
    getSongsByGenre(slug),
    getAllSongs(),
    getGenres(),
  ]);
  const top = songs.slice(0, 6);
  const totalPlays = songs.reduce((total, song) => total + song.plays, 0);

  return (
    <div className="rise-in">
      <nav className="mb-4 flex items-center gap-2 text-xs text-white/40">
        <Link href="/" className="transition hover:text-white">
          হোম
        </Link>
        <span>/</span>
        <span className="text-white/70">{genre.name}</span>
      </nav>

      <section
        className="relative overflow-hidden rounded-[28px] border border-white/10 p-6 sm:p-10"
        style={{
          backgroundImage: `linear-gradient(120deg, ${genre.accentFrom}40, ${genre.accentTo}20 55%, rgba(7,6,12,0.6))`,
        }}
      >
        <div className="relative">
          <span
            className="font-display grid h-14 w-14 place-items-center rounded-2xl text-2xl font-bold text-white shadow-xl"
            style={{ backgroundImage: `linear-gradient(135deg, ${genre.accentFrom}, ${genre.accentTo})` }}
          >
            {genre.name.charAt(0)}
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">
            {genre.nameEn}
          </p>
          <h1 className="font-display mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">
            {genre.name}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
            {genre.tagline}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <PlayAllButton songs={songs} label={`${genre.name} বাজাও`} />
            <span className="chip rounded-full px-4 py-2 text-xs">
              {toBn(genre.songCount)} টি গান · {formatCount(totalPlays)} প্লে
            </span>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading title={`${genre.name} — সেরা গানগুলো`} eyebrow="টপ চার্ট" />
        <div className="panel rounded-3xl p-2 sm:p-3">
          <div className="divide-y divide-white/5">
            {top.map((song, index) => (
              <SongRow key={song.youtubeId} song={song} list={songs} position={index + 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading
          title="এই জনরার সব গান"
          eyebrow="ব্রাউজ করুন"
          description="চাইলে অন্য জনরাতেও চলে যান — নিচের চিপগুলো ব্যবহার করুন।"
        />
        <SongBrowser songs={allSongs} genres={genres} initialGenre={slug} />
      </section>
    </div>
  );
}
