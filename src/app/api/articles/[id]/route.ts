import { eq } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { bool, jsonError, num, str, tags, uniqueArticleSlug, withUser } from "@/lib/api";
import { readingTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const articleId = Number.parseInt(id, 10);
  if (!Number.isFinite(articleId)) return jsonError("Invalid article id.");

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }
  const body = payload as Record<string, unknown>;

  const [existing] = await db.select().from(articles).where(eq(articles.id, articleId)).limit(1);
  if (!existing) return jsonError("Article not found.", 404);

  const updates: Record<string, unknown> = { updatedAt: new Date() };

  if ("title" in body) {
    const title = str(body.title);
    if (title.length < 6) return jsonError("The headline is too short.");
    updates.title = title;
    if (title !== existing.title) updates.slug = await uniqueArticleSlug(title, articleId);
  }
  if ("excerpt" in body) updates.excerpt = str(body.excerpt);
  if ("content" in body) {
    const content = str(body.content);
    if (content.length < 40) return jsonError("The article body needs at least 40 characters.");
    updates.content = content;
    updates.readMinutes = readingTime(content);
  }
  if ("categoryId" in body) updates.categoryId = num(body.categoryId, 0) || null;
  if ("imageUrl" in body) updates.imageUrl = str(body.imageUrl);
  if ("featured" in body) updates.featured = bool(body.featured);
  if ("tags" in body) updates.tags = tags(body.tags);
  if ("status" in body) {
    const status = str(body.status);
    if (!["draft", "published", "archived"].includes(status)) return jsonError("Unknown status.");
    updates.status = status;
    if (status === "published" && !existing.publishedAt) updates.publishedAt = new Date();
    if (status === "draft") updates.publishedAt = null;
  }

  try {
    const [updated] = await db.update(articles).set(updates).where(eq(articles.id, articleId)).returning();
    return Response.json({ article: updated });
  } catch (error) {
    console.error("[articles:update]", error);
    return jsonError("Could not update the article.", 500);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const articleId = Number.parseInt(id, 10);
  if (!Number.isFinite(articleId)) return jsonError("Invalid article id.");

  try {
    const deleted = await db.delete(articles).where(eq(articles.id, articleId)).returning({ id: articles.id });
    if (!deleted.length) return jsonError("Article not found.", 404);
    return Response.json({ ok: true, id: articleId });
  } catch (error) {
    console.error("[articles:delete]", error);
    return jsonError("Could not delete the article.", 500);
  }
}
