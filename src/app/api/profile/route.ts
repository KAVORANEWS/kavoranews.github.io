import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { jsonError, str, withUser } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  const auth = await withUser();
  if ("response" in auth) return auth.response;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Invalid request body.");
  }
  const body = payload as Record<string, unknown>;
  const action = str(body.action, "profile");

  if (action === "password") {
    const currentPassword = str(body.currentPassword);
    const newPassword = str(body.newPassword);
    if (newPassword.length < 8) return jsonError("New password must be at least 8 characters.");
    const [record] = await db.select().from(users).where(eq(users.id, auth.user.id)).limit(1);
    if (!record || !verifyPassword(currentPassword, record.passwordHash)) {
      return jsonError("Your current password is incorrect.", 401);
    }
    await db.update(users).set({ passwordHash: hashPassword(newPassword) }).where(eq(users.id, auth.user.id));
    return Response.json({ ok: true });
  }

  const name = str(body.name, auth.user.name);
  const jobTitle = str(body.jobTitle, auth.user.jobTitle);
  const bio = str(body.bio, auth.user.bio);
  if (name.length < 2) return jsonError("Please enter your name.");

  try {
    const [updated] = await db
      .update(users)
      .set({ name, jobTitle, bio: bio.slice(0, 400) })
      .where(eq(users.id, auth.user.id))
      .returning({ id: users.id, name: users.name, jobTitle: users.jobTitle, bio: users.bio });
    return Response.json({ user: updated });
  } catch (error) {
    console.error("[profile:update]", error);
    return jsonError("Could not save your profile.", 500);
  }
}
