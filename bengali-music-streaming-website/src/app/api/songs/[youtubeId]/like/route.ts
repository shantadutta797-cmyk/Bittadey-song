import { decrementLikes, incrementLikes } from "@/lib/queries";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ youtubeId: string }> };

async function updateLikes(youtubeId: string, direction: "add" | "remove") {
  try {
    const likes =
      direction === "add" ? await incrementLikes(youtubeId) : await decrementLikes(youtubeId);
    if (likes === null) {
      return Response.json({ error: "গানটি পাওয়া যায়নি" }, { status: 404 });
    }
    return Response.json({ youtubeId, likes, liked: direction === "add" });
  } catch {
    return Response.json({ error: "লাইক গণনা করা যায়নি" }, { status: 500 });
  }
}

export async function POST(_request: Request, { params }: Context) {
  const { youtubeId } = await params;
  return updateLikes(youtubeId, "add");
}

export async function DELETE(_request: Request, { params }: Context) {
  const { youtubeId } = await params;
  return updateLikes(youtubeId, "remove");
}
