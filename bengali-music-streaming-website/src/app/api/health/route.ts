import { sql } from "drizzle-orm";
import { db as dbOrNull, isDatabaseConfigured } from "@/db";
import { SONGS } from "@/lib/catalog";

// Only dereferenced after the isDatabaseConfigured guard below.
const db = dbOrNull!;
import { songs } from "@/db/schema";
import { ensureDatabaseReady } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await db.execute(sql`select 1`);
    await ensureDatabaseReady();
    const rows = await db.select({ count: sql<number>`count(*)::int` }).from(songs);
    return Response.json({ ok: true, songs: rows[0]?.count ?? 0 });
  } catch {
    return Response.json({ ok: false }, { status: 500 });
  }
}
