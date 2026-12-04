import { eq } from "drizzle-orm";
import { db } from "@/db";
import { comments } from "@/db/schema";
import { jsonError, str, withUser } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const commentId = Number.parseInt(id, 10);
  if (!Number.isFinite(commentId)) return jsonError("Invalid comment id.");

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }
  const status = str((payload as Record<string, unknown>).status);
  if (!["pending", "approved", "spam"].includes(status)) return jsonError("Unknown moderation status.");

  try {
    const [updated] = await db
      .update(comments)
      .set({ status })
      .where(eq(comments.id, commentId))
      .returning();
    if (!updated) return jsonError("Comment not found.", 404);
    return Response.json({ comment: updated });
  } catch (error) {
    console.error("[comments:update]", error);
    return jsonError("Could not update the comment.", 500);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const commentId = Number.parseInt(id, 10);
  if (!Number.isFinite(commentId)) return jsonError("Invalid comment id.");

  try {
    const deleted = await db.delete(comments).where(eq(comments.id, commentId)).returning({ id: comments.id });
    if (!deleted.length) return jsonError("Comment not found.", 404);
    return Response.json({ ok: true, id: commentId });
  } catch (error) {
    console.error("[comments:delete]", error);
    return jsonError("Could not delete the comment.", 500);
  }
}
