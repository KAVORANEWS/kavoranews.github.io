import { and, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { getCurrentUser, type SafeUser } from "@/lib/auth";
import { slugify } from "@/lib/format";

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export async function withUser(): Promise<{ user: SafeUser } | { response: Response }> {
  const user = await getCurrentUser();
  if (!user) {
    return { response: jsonError("You need to sign in to do that.", 401) };
  }
  return { user };
}

export function str(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

export function num(value: unknown, fallback = 0): number {
  const parsed = typeof value === "number" ? value : Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export function bool(value: unknown, fallback = false): boolean {
  if (typeof value === "boolean") return value;
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

export function tags(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean).slice(0, 8);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 8);
  }
  return [];
}

export async function uniqueArticleSlug(title: string, excludeId?: number): Promise<string> {
  const base = slugify(title) || `story-${Date.now()}`;
  let candidate = base;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const existing = await db
      .select({ id: articles.id })
      .from(articles)
      .where(
        excludeId
          ? and(eq(articles.slug, candidate), ne(articles.id, excludeId))
          : eq(articles.slug, candidate),
      )
      .limit(1);
    if (!existing.length) return candidate;
    candidate = `${base}-${attempt + 2}`;
  }
  return `${base}-${Date.now()}`;
}

export async function uniqueCategorySlug(name: string, excludeId?: number): Promise<string> {
  const base = slugify(name) || `topic-${Date.now()}`;
  let candidate = base;
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const { categories } = await import("@/db/schema");
    const existing = await db
      .select({ id: categories.id })
      .from(categories)
      .where(
        excludeId
          ? and(eq(categories.slug, candidate), ne(categories.id, excludeId))
          : eq(categories.slug, candidate),
      )
      .limit(1);
    if (!existing.length) return candidate;
    candidate = `${base}-${attempt + 2}`;
  }
  return `${base}-${Date.now()}`;
}
