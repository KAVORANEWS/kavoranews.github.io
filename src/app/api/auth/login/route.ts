import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { createSession, sanitizeEmail, verifyPassword } from "@/lib/auth";
import { ensureSeeded } from "@/db/seed";
import { jsonError, str } from "@/lib/api";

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
  const email = sanitizeEmail(str(body.email));
  const password = str(body.password);

  if (!email || !password) return jsonError("Email and password are required.");

  try {
    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return jsonError("Those credentials do not match our records.", 401);
    }
    await createSession(user.id);
    return Response.json({ user: { id: user.id, name: user.name, email: user.email } });
  } catch (error) {
    console.error("[login]", error);
    return jsonError("Could not sign you in right now.", 500);
  }
}
