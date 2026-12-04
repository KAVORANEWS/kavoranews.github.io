import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, hashPassword, isValidEmail, sanitizeEmail, verifyPassword } from "@/lib/auth";
import { ensureSeeded } from "@/db/seed";
import { jsonError, str } from "@/lib/api";
import { eq } from "drizzle-orm";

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
  const name = str(body.name);
  const email = sanitizeEmail(str(body.email));
  const password = str(body.password);

  if (name.length < 2) return jsonError("Please enter your full name.");
  if (!isValidEmail(email)) return jsonError("Please enter a valid email address.");
  if (password.length < 8) return jsonError("Password must be at least 8 characters.");

  try {
    const existing = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (existing.length) return jsonError("An account with that email already exists.", 409);

    const [user] = await db
      .insert(users)
      .values({
        name,
        email,
        passwordHash: hashPassword(password),
        role: "editor",
        jobTitle: "Newsroom Contributor",
        bio: "New to the KavoraNews desk.",
      })
      .returning();

    // Guard against a race where the demo seed inserted the same account.
    if (!user) {
      const [fallback] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (!fallback || !verifyPassword(password, fallback.passwordHash)) {
        return jsonError("Could not create your account. Please try again.", 500);
      }
      await createSession(fallback.id);
      return Response.json({ user: { id: fallback.id, name: fallback.name, email: fallback.email } });
    }

    await createSession(user.id);
    return Response.json({ user: { id: user.id, name: user.name, email: user.email } }, { status: 201 });
  } catch (error) {
    console.error("[signup]", error);
    return jsonError("Something went wrong creating your account.", 500);
  }
}
