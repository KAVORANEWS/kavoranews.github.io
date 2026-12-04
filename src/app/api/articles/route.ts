import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { bool, jsonError, num, str, tags, uniqueArticleSlug, withUser } from "@/lib/api";
import { readingTime } from "@/lib/format";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await ensureSeeded().catch(() => false);
  const url = new URL(request.url);
  const status = url.searchParams.get("status");
  const rows = await db
    .select({
      id: articles.id,
      title: articles.title,
      slug: articles.slug,
      status: articles.status,
      featured: articles.featured,
      views: articles.views,
      publishedAt: articles.publishedAt,
      updatedAt: articles.updatedAt,
      authorName: articles.authorName,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(status ? eq(articles.status, status) : undefined)
    .orderBy(desc(articles.updatedAt))
    .limit(100);
  return Response.json({ articles: rows });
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
  const body = payload as Record<string, unknown>;
  const title = str(body.title);
  const excerpt = str(body.excerpt);
  const content = str(body.content);
  const status = ["draft", "published", "archived"].includes(str(body.status))
    ? str(body.status)
    : "draft";
  const imageUrl = str(body.imageUrl);

  if (title.length < 6) return jsonError("Give the story a headline of at least 6 characters.");
  if (excerpt.length < 10) return jsonError("Add a short summary of at least 10 characters.");
  if (content.length < 40) return jsonError("The article body needs at least 40 characters.");

  const categoryId = num(body.categoryId, 0);
  if (categoryId) {
    const [category] = await db.select({ id: categories.id }).from(categories).where(eq(categories.id, categoryId)).limit(1);
    if (!category) return jsonError("That section does not exist.");
  }

  const slug = await uniqueArticleSlug(title);
  const now = new Date();

  try {
    const [created] = await db
      .insert(articles)
      .values({
        title,
        slug,
        excerpt,
        content,
        categoryId: categoryId || null,
        authorId: auth.user.id,
        authorName: auth.user.name,
        imageUrl:
          imageUrl ||
          "https://images.pexels.com/photos/30129034/pexels-photo-30129034.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200",
        status,
        featured: bool(body.featured),
        tags: tags(body.tags),
        readMinutes: readingTime(content),
        publishedAt: status === "published" ? now : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await db.execute(sql`update articles set views = views where id = ${created.id}`);
    return Response.json({ article: created }, { status: 201 });
  } catch (error) {
    console.error("[articles:create]", error);
    return jsonError("Could not save the article.", 500);
  }
}
