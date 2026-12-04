import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, comments } from "@/db/schema";
import { jsonError, num, str } from "@/lib/api";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await ensureSeeded().catch(() => false);
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }
  const body = payload as Record<string, unknown>;
  const articleId = num(body.articleId);
  const authorName = str(body.authorName) || "Anonymous reader";
  const text = str(body.body);

  if (!articleId) return jsonError("Missing article.");
  if (text.length < 4) return jsonError("Your comment is too short.");
  if (text.length > 1200) return jsonError("Please keep comments under 1200 characters.");

  const [article] = await db.select({ id: articles.id }).from(articles).where(eq(articles.id, articleId)).limit(1);
  if (!article) return jsonError("Article not found.", 404);

  try {
    const [created] = await db
      .insert(comments)
      .values({ articleId, authorName: authorName.slice(0, 80), body: text, status: "pending" })
      .returning();
    return Response.json({ comment: created }, { status: 201 });
  } catch (error) {
    console.error("[comments:create]", error);
    return jsonError("Could not post your comment.", 500);
  }
}
