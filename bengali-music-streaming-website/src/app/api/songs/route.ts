import type { NextRequest } from "next/server";
import { getAllSongs, getSongsByGenre, searchSongs } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get("q")?.trim() ?? "";
  const genre = params.get("genre")?.trim() ?? "";
  const limitParam = Number(params.get("limit") ?? "200");
  const limit = Number.isFinite(limitParam) ? Math.min(300, Math.max(1, limitParam)) : 200;

  try {
    const songs = query
      ? await searchSongs(query, limit)
      : genre
        ? await getSongsByGenre(genre)
        : await getAllSongs();
    return Response.json({ count: songs.length, songs: songs.slice(0, limit) });
  } catch {
    return Response.json({ error: "সার্ভারে সমস্যা হয়েছে" }, { status: 500 });
  }
}
