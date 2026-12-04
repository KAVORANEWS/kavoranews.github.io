import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, bookmarks } from "@/db/schema";
import { jsonError, num, withUser } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await withUser();
  if ("response" in auth) return auth.response;
  const rows = await db
    .select({ articleId: bookmarks.articleId, id: bookmarks.id })
    .from(bookmarks)
    .where(eq(bookmarks.userId, auth.user.id));
  return Response.json({ bookmarks: rows });
}

export async function POST(request: Request) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }
  const articleId = num((payload as Record<string, unknown>).articleId);
  if (!articleId) return jsonError("Missing article.");

  const [article] = await db.select({ id: articles.id }).from(articles).where(eq(articles.id, articleId)).limit(1);
  if (!article) return jsonError("Article not found.", 404);

  try {
    const existing = await db
      .select({ id: bookmarks.id })
      .from(bookmarks)
      .where(and(eq(bookmarks.userId, auth.user.id), eq(bookmarks.articleId, articleId)))
      .limit(1);

    if (existing.length) {
      await db.delete(bookmarks).where(eq(bookmarks.id, existing[0].id));
      return Response.json({ saved: false, articleId });
    }

    await db.insert(bookmarks).values({ userId: auth.user.id, articleId }).onConflictDoNothing();
    return Response.json({ saved: true, articleId });
  } catch (error) {
    console.error("[bookmarks:toggle]", error);
    return jsonError("Could not update your reading list.", 500);
  }
}

export async function DELETE(request: Request) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;
  const articleId = num(new URL(request.url).searchParams.get("articleId"));
  if (!articleId) return jsonError("Missing article.");

  await db
    .delete(bookmarks)
    .where(and(eq(bookmarks.userId, auth.user.id), eq(bookmarks.articleId, articleId)));
  return Response.json({ ok: true, articleId });
}
