import { incrementPlays } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ youtubeId: string }> },
) {
  const { youtubeId } = await params;
  try {
    const plays = await incrementPlays(youtubeId);
    if (plays === null) {
      return Response.json({ error: "গানটি পাওয়া যায়নি" }, { status: 404 });
    }
    return Response.json({ youtubeId, plays });
  } catch {
    return Response.json({ error: "প্লে গণনা করা যায়নি" }, { status: 500 });
  }
}
