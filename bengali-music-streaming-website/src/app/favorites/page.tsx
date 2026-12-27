import type { Metadata } from "next";
import { FavoritesList } from "@/components/favorites-list";
import { SectionHeading } from "@/components/section-heading";
import { getAllSongs } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "লাইক করা গান",
  description: "আপনার লাইক করা বাংলা গানগুলো এক জায়গায় সংরক্ষিত।",
};

export default async function FavoritesPage() {
  const songs = await getAllSongs();

  return (
    <div className="rise-in">
      <SectionHeading
        title="লাইক করা গান"
        eyebrow="আপনার লাইক"
        description="আপনার ব্রাউজারে সংরক্ষিত লাইক করা গান। যেকোনো গানের হার্ট আইকনে ক্লিক করে লাইক দিন বা সরিয়ে নিন।"
      />
      <FavoritesList songs={songs} />
    </div>
  );
}
