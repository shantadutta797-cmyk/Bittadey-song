import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/section-heading";
import { PlayAllButton, SongCard } from "@/components/song-card";
import { formatCount, toBn } from "@/lib/format";
import { getArtist } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const result = await getArtist(slug);
  if (!result) return { title: "শিল্পী পাওয়া যায়নি" };
  return {
    title: `${result.artist.name} এর সব বাংলা গান`,
    description: `${result.artist.name} এর ${result.artist.songCount} টি গান শুনুন — ${result.artist.genres.join(", ")}।`,
  };
}

export default async function ArtistPage({ params }: Params) {
  const { slug } = await params;
  const result = await getArtist(slug);
  if (!result) notFound();
  const { artist, songs } = result;

  return (
    <div className="rise-in">
      <nav className="mb-4 flex items-center gap-2 text-xs text-white/40">
        <Link href="/" className="transition hover:text-white">
          হোম
        </Link>
        <span>/</span>
        <span className="text-white/70">{artist.name}</span>
      </nav>

      <section className="panel relative overflow-hidden rounded-[28px] p-6 sm:p-10">
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--brand)]/25 blur-3xl" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <span className="font-display grid h-24 w-24 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[var(--brand)] via-[#7c3aed] to-[#0ea5e9] text-4xl font-bold text-white shadow-2xl sm:h-32 sm:w-32">
            {artist.name.charAt(0)}
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--brand-2)]">
              শিল্পী
            </p>
            <h1 className="font-display mt-1 text-3xl font-extrabold leading-tight sm:text-4xl">
              {artist.name}
            </h1>
            <div className="mt-3 flex flex-wrap gap-2">
              {artist.genres.map((genre) => (
                <span key={genre} className="chip rounded-full px-3 py-1 text-xs">
                  {genre}
                </span>
              ))}
            </div>
            <p className="mt-4 text-sm text-white/55">
              {toBn(artist.songCount)} টি গান · {formatCount(artist.plays)} প্লে
            </p>
            <div className="mt-5">
              <PlayAllButton songs={songs} label={`${artist.name} এর গান বাজাও`} />
            </div>
          </div>
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading
          title={`${artist.name} এর গান`}
          eyebrow="ডিসকোগ্রাফি"
          description="থাম্বনেইলে ক্লিক করলেই গান বাজবে, পুরো তালিকা প্লে-চেইনে যোগ হবে।"
        />
        <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
          {songs.map((song) => (
            <SongCard key={song.youtubeId} song={song} list={songs} />
          ))}
        </div>
      </section>
    </div>
  );
}
