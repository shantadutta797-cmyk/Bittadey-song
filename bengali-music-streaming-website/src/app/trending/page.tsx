import type { Metadata } from "next";
import { SectionHeading } from "@/components/section-heading";
import { PlayAllButton, SongRow } from "@/components/song-card";
import { TrendIcon } from "@/components/icons";
import { formatCount, toBn } from "@/lib/format";
import { getAllSongs } from "@/lib/queries";
import { SITE_SHORT_NAME } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ট্রেন্ডিং বাংলা গান — টপ চার্ট",
  description: "এই মুহূর্তে সবচেয়ে বেশি শোনা বাংলা গানের চার্ট।",
};

export default async function TrendingPage() {
  const songs = await getAllSongs();
  const chart = songs.slice(0, 30);
  const totalPlays = chart.reduce((total, song) => total + song.plays, 0);

  return (
    <div className="rise-in">
      <section className="relative overflow-hidden rounded-[28px] border border-white/10 bg-gradient-to-br from-[var(--brand)]/25 via-[#7c3aed]/15 to-transparent p-6 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-2)]">
          <TrendIcon className="h-3.5 w-3.5" />
          টপ {toBn(chart.length)}
        </span>
        <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
          ট্রেন্ডিং বাংলা গান
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60 sm:text-base">
          {SITE_SHORT_NAME}-এর শ্রোতারা এই মুহূর্তে সবচেয়ে বেশি যে {toBn(chart.length)} টি গান বাজাচ্ছেন।
          মোট {formatCount(totalPlays)} প্লে।
        </p>
        <div className="mt-6">
          <PlayAllButton songs={chart} label="পুরো চার্ট বাজাও" />
        </div>
      </section>

      <section className="mt-10">
        <SectionHeading
          title="চার্ট তালিকা"
          eyebrow="সাপ্তাহিক"
          description="প্লে সংখ্যার ভিত্তিতে সাজানো — যেকোনো গানে ক্লিক করলেই বাজবে।"
        />
        <div className="panel rounded-3xl p-2 sm:p-3">
          <div className="divide-y divide-white/5">
            {chart.map((song, index) => (
              <SongRow key={song.youtubeId} song={song} list={chart} position={index + 1} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
