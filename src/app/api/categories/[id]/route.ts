import { eq } from "drizzle-orm";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { jsonError, str, uniqueCategorySlug, withUser } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const categoryId = Number.parseInt(id, 10);
  if (!Number.isFinite(categoryId)) return jsonError("Invalid section id.");

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }
  const body = payload as Record<string, unknown>;

  const [existing] = await db.select().from(categories).where(eq(categories.id, categoryId)).limit(1);
  if (!existing) return jsonError("Section not found.", 404);

  const updates: Record<string, unknown> = {};
  if ("name" in body) {
    const name = str(body.name);
    if (name.length < 3) return jsonError("Section names need at least 3 characters.");
    updates.name = name;
    if (name !== existing.name) updates.slug = await uniqueCategorySlug(name, categoryId);
  }
  if ("description" in body) updates.description = str(body.description);
  if ("accent" in body && /^#[0-9a-fA-F]{6}$/.test(str(body.accent))) updates.accent = str(body.accent);

  try {
    const [updated] = await db.update(categories).set(updates).where(eq(categories.id, categoryId)).returning();
    return Response.json({ category: updated });
  } catch (error) {
    console.error("[categories:update]", error);
    return jsonError("Could not update the section.", 500);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const categoryId = Number.parseInt(id, 10);
  if (!Number.isFinite(categoryId)) return jsonError("Invalid section id.");

  try {
    const deleted = await db.delete(categories).where(eq(categories.id, categoryId)).returning({ id: categories.id });
    if (!deleted.length) return jsonError("Section not found.", 404);
    return Response.json({ ok: true, id: categoryId });
  } catch (error) {
    console.error("[categories:delete]", error);
    return jsonError("Could not delete the section.", 500);
  }
}
