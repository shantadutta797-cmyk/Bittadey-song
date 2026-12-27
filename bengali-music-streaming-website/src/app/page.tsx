import Link from "next/link";
import { PersonalRows } from "@/components/personal-rows";
import { SectionHeading } from "@/components/section-heading";
import { PlayAllButton, SongCard, SongRow } from "@/components/song-card";
import { SongBrowser } from "@/components/song-browser";
import { SongScroller } from "@/components/song-scroller";
import { Thumb } from "@/components/thumb";
import { TrendIcon } from "@/components/icons";
import { displayTitle, formatCount, toBn } from "@/lib/format";
import { getAllSongs, getArtists, getGenres, getStats } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [songs, genres, artists, stats] = await Promise.all([
    getAllSongs(),
    getGenres(),
    getArtists(12),
    getStats(),
  ]);

  const featured = songs.find((song) => song.isFeatured) ?? songs[0];
  const chart = songs.slice(0, 8);
  const freshSongs = [...songs]
    .sort((a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0) || b.plays - a.plays)
    .slice(0, 10);

  return (
    <div className="rise-in">
      {/* ── হিরো ─────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[28px] border border-white/10">
        <div className="absolute inset-0">
          {featured && (
            <Thumb
              youtubeId={featured.youtubeId}
              alt=""
              className="h-full w-full scale-125 object-cover opacity-25 blur-2xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#07060c] via-[#07060c]/85 to-[#07060c]/40" />
        </div>

        <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:p-12">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-2)]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--brand)]" />
              আজকের সেরা
            </span>
            <h1 className="font-display mt-4 text-[30px] font-extrabold leading-[1.15] sm:text-5xl">
              বাংলা গানের <span className="text-gradient">সব সুর</span> এক ঠিকানায়
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
              আধুনিক গান, ব্যান্ড, লোকগীতি, রবীন্দ্রসংগীত, নজরুলগীতি, হিপ-হপ থেকে চলচ্চিত্রের গান —
              {` ${toBn(stats.songs)} `}টি বাছাই করা বাংলা গান। থাম্বনেইলে ক্লিক করলেই গান বাজবে।
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {featured && <PlayAllButton songs={songs} label="রেডি প্লে-তালিকা বাজাও" />}
              <Link
                href="/trending"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white/85 transition hover:border-white/35 hover:bg-white/10"
              >
                <TrendIcon className="h-4 w-4" />
                ট্রেন্ডিং চার্ট
              </Link>
            </div>

            <dl className="mt-8 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "গান", value: toBn(stats.songs) },
                { label: "শিল্পী", value: toBn(stats.artists) },
                { label: "জনরা", value: toBn(stats.genres) },
                { label: "মোট প্লে", value: formatCount(stats.plays) },
              ].map((item) => (
                <div key={item.label} className="panel rounded-2xl px-3 py-2.5">
                  <dt className="text-[11px] text-white/45">{item.label}</dt>
                  <dd className="font-display text-lg font-bold text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {featured && (
            <div className="lg:pl-4">
              <div className="mx-auto max-w-md">
                <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/40">
                  আজকের নির্বাচিত গান
                </p>
                <SongCard song={featured} list={songs} />
                <p className="mt-3 text-xs text-white/40">
                  {featured.artist}
                  {featured.album ? ` · ${featured.album}` : ""} · {featured.genreName} ·{" "}
                  {formatCount(featured.plays)} প্লে
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ── ট্রেন্ডিং চার্ট ──────────────────────────────────────────── */}
      <section className="mt-12">
        <SectionHeading
          title="ট্রেন্ডিং চার্ট"
          eyebrow="এই মুহূর্তে জনপ্রিয়"
          description="শ্রোতারা সবচেয়ে বেশি যে গানগুলো বাজাচ্ছেন।"
          action={{ href: "/trending", label: "পুরো চার্ট দেখুন" }}
        />
        <div className="panel rounded-3xl p-2 sm:p-3">
          <div className="divide-y divide-white/5">
            {chart.map((song, index) => (
              <SongRow key={song.youtubeId} song={song} list={songs} position={index + 1} />
            ))}
          </div>
        </div>
      </section>

      {/* ── নতুন গান ─────────────────────────────────────────────────── */}
      <div className="mt-12">
        <SongScroller
          title="নতুন ও সাম্প্রতিক গান"
          eyebrow="সদ্য আসা"
          description="সাম্প্রতিক বছরগুলোর আলোচিত বাংলা গান।"
          songs={freshSongs}
        />
      </div>

      {/* ── জনরা ─────────────────────────────────────────────────────── */}
      <section className="mt-4">
        <SectionHeading
          id="genres"
          title="জনরা অনুযায়ী শুনুন"
          eyebrow="জনরা"
          description="মুড অনুযায়ী বেছে নিন — আধুনিক থেকে দেশাত্মবোধক পর্যন্ত সব ধরন।"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {genres.map((genre) => (
            <Link
              key={genre.slug}
              href={`/genre/${genre.slug}`}
              className="card-hover group relative overflow-hidden rounded-2xl border border-white/10 p-4 sm:p-5"
              style={{
                backgroundImage: `linear-gradient(135deg, ${genre.accentFrom}33, ${genre.accentTo}18 60%, rgba(255,255,255,0.03))`,
              }}
            >
              <span
                className="font-display flex h-11 w-11 items-center justify-center rounded-xl text-lg font-bold text-white shadow-lg"
                style={{ backgroundImage: `linear-gradient(135deg, ${genre.accentFrom}, ${genre.accentTo})` }}
              >
                {genre.name.charAt(0)}
              </span>
              <h3 className="font-display mt-4 text-lg font-bold leading-tight text-white">
                {genre.name}
              </h3>
              <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-white/40">
                {genre.nameEn}
              </p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/55">
                {genre.tagline}
              </p>
              <p className="mt-4 text-xs font-medium text-white/70">
                {toBn(genre.songCount)} টি গান →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── সব গান ───────────────────────────────────────────────────── */}
      <section className="mt-12">
        <SectionHeading
          title="সব গান ব্রাউজ করুন"
          eyebrow="সম্পূর্ণ সংগ্রহ"
          description="নাম, শিল্পী বা অ্যালবাম দিয়ে খুঁজুন; জনরা ও মুড অনুযায়ী ফিল্টার করুন।"
        />
        <SongBrowser songs={songs} genres={genres} />
      </section>

      {/* ── শিল্পী ───────────────────────────────────────────────────── */}
      <section className="mt-12">
        <SectionHeading
          id="artists"
          title="জনপ্রিয় শিল্পী"
          eyebrow="শিল্পীগণ"
          description="প্রতিটি শিল্পীর নামে ক্লিক করে তাঁর সব গান শুনুন।"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {artists.map((artist) => (
            <Link
              key={artist.slug}
              href={`/artist/${artist.slug}`}
              className="card-hover panel flex flex-col items-center gap-3 rounded-2xl px-3 py-5 text-center"
            >
              <span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[var(--brand)] via-[#7c3aed] to-[#0ea5e9] text-xl font-bold text-white shadow-lg">
                {artist.name.charAt(0)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-white">{artist.name}</span>
                <span className="mt-0.5 block text-xs text-white/45">
                  {toBn(artist.songCount)} টি গান
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── ব্যক্তিগত তালিকা ────────────────────────────────────────── */}
      <div className="mt-14">
        <PersonalRows songs={songs} />
      </div>

      <p className="mt-10 text-center text-xs text-white/30">
        {featured ? `এখন শুনুন: ${displayTitle(featured)} — ${featured.artist}` : ""}
      </p>
    </div>
  );
}
