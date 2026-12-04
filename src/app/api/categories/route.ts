import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { jsonError, str, uniqueCategorySlug, withUser } from "@/lib/api";
import { ensureSeeded } from "@/db/seed";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded().catch(() => false);
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      accent: categories.accent,
      articleCount: sql<number>`count(${articles.id})::int`,
    })
    .from(categories)
    .leftJoin(articles, eq(articles.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.name));
  return Response.json({ categories: rows });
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
  const name = str(body.name);
  const description = str(body.description);
  const accent = /^#[0-9a-fA-F]{6}$/.test(str(body.accent)) ? str(body.accent) : "#DB4A22";

  if (name.length < 3) return jsonError("Section names need at least 3 characters.");

  try {
    const slug = await uniqueCategorySlug(name);
    const [created] = await db.insert(categories).values({ name, slug, description, accent }).returning();
    return Response.json({ category: { ...created, articleCount: 0 } }, { status: 201 });
  } catch (error) {
    console.error("[categories:create]", error);
    return jsonError("Could not create the section.", 500);
  }
}
