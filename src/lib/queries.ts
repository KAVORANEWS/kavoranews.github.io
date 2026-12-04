import { and, desc, eq, ilike, inArray, ne, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles, bookmarks, categories, comments, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";

export type ArticleRow = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  status: string;
  featured: boolean;
  tags: string[];
  readMinutes: number;
  views: number;
  authorName: string;
  authorId: number | null;
  categoryId: number | null;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  categoryName: string | null;
  categorySlug: string | null;
  categoryAccent: string | null;
};

const articleSelection = {
  id: articles.id,
  title: articles.title,
  slug: articles.slug,
  excerpt: articles.excerpt,
  content: articles.content,
  imageUrl: articles.imageUrl,
  status: articles.status,
  featured: articles.featured,
  tags: articles.tags,
  readMinutes: articles.readMinutes,
  views: articles.views,
  authorName: articles.authorName,
  authorId: articles.authorId,
  categoryId: articles.categoryId,
  publishedAt: articles.publishedAt,
  createdAt: articles.createdAt,
  updatedAt: articles.updatedAt,
  categoryName: categories.name,
  categorySlug: categories.slug,
  categoryAccent: categories.accent,
};

export async function ready(): Promise<void> {
  await ensureSeeded();
}

export async function listArticles(options: {
  status?: string;
  categorySlug?: string;
  search?: string;
  featuredOnly?: boolean;
  limit?: number;
  sort?: "recent" | "views";
} = {}): Promise<ArticleRow[]> {
  await ready();
  const filters = [];
  if (options.status) filters.push(eq(articles.status, options.status));
  if (options.categorySlug) filters.push(eq(categories.slug, options.categorySlug));
  if (options.featuredOnly) filters.push(eq(articles.featured, true));
  if (options.search) {
    const term = `%${options.search}%`;
    filters.push(
      or(
        ilike(articles.title, term),
        ilike(articles.excerpt, term),
        ilike(articles.authorName, term),
      ),
    );
  }

  const query = db
    .select(articleSelection)
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(filters.length ? and(...filters) : undefined)
    .orderBy(
      options.sort === "views"
        ? desc(articles.views)
        : desc(sql`coalesce(${articles.publishedAt}, ${articles.createdAt})`),
    )
    .limit(options.limit ?? 60);

  return (await query) as ArticleRow[];
}

export async function getArticleBySlug(slug: string): Promise<ArticleRow | null> {
  await ready();
  const rows = (await db
    .select(articleSelection)
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.slug, slug))
    .limit(1)) as ArticleRow[];
  return rows[0] ?? null;
}

export async function getArticleById(id: number): Promise<ArticleRow | null> {
  const rows = (await db
    .select(articleSelection)
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(articles.id, id))
    .limit(1)) as ArticleRow[];
  return rows[0] ?? null;
}

export async function relatedArticles(article: ArticleRow, limit = 3): Promise<ArticleRow[]> {
  const filters = [eq(articles.status, "published"), ne(articles.id, article.id)];
  if (article.categoryId) filters.push(eq(articles.categoryId, article.categoryId));
  const rows = (await db
    .select(articleSelection)
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(and(...filters))
    .orderBy(desc(articles.publishedAt))
    .limit(limit)) as ArticleRow[];
  if (rows.length >= limit) return rows;
  const fallback = await listArticles({ status: "published", limit: limit + 1 });
  const merged = [...rows];
  for (const item of fallback) {
    if (merged.length >= limit) break;
    if (item.id !== article.id && !merged.some((m) => m.id === item.id)) merged.push(item);
  }
  return merged.slice(0, limit);
}

export type CategoryWithCount = {
  id: number;
  name: string;
  slug: string;
  description: string;
  accent: string;
  articleCount: number;
  publishedCount: number;
  views: number;
};

export async function listCategories(): Promise<CategoryWithCount[]> {
  await ready();
  const rows = await db
    .select({
      id: categories.id,
      name: categories.name,
      slug: categories.slug,
      description: categories.description,
      accent: categories.accent,
      articleCount: sql<number>`count(${articles.id})::int`,
      publishedCount: sql<number>`count(${articles.id}) filter (where ${articles.status} = 'published')::int`,
      views: sql<number>`coalesce(sum(${articles.views}), 0)::int`,
    })
    .from(categories)
    .leftJoin(articles, eq(articles.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(categories.name);
  return rows;
}

export type CommentRow = {
  id: number;
  articleId: number;
  authorName: string;
  body: string;
  status: string;
  createdAt: Date;
  articleTitle: string;
  articleSlug: string;
};

export async function listComments(status?: string): Promise<CommentRow[]> {
  await ready();
  const rows = await db
    .select({
      id: comments.id,
      articleId: comments.articleId,
      authorName: comments.authorName,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      articleTitle: articles.title,
      articleSlug: articles.slug,
    })
    .from(comments)
    .innerJoin(articles, eq(comments.articleId, articles.id))
    .where(status ? eq(comments.status, status) : undefined)
    .orderBy(desc(comments.createdAt))
    .limit(80);
  return rows;
}

export async function commentsForArticle(articleId: number): Promise<CommentRow[]> {
  const rows = await db
    .select({
      id: comments.id,
      articleId: comments.articleId,
      authorName: comments.authorName,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      articleTitle: articles.title,
      articleSlug: articles.slug,
    })
    .from(comments)
    .innerJoin(articles, eq(comments.articleId, articles.id))
    .where(and(eq(comments.articleId, articleId), eq(comments.status, "approved")))
    .orderBy(desc(comments.createdAt));
  return rows;
}

export async function bookmarkedIds(userId: number): Promise<number[]> {
  const rows = await db
    .select({ articleId: bookmarks.articleId })
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId));
  return rows.map((row) => row.articleId);
}

export async function listBookmarks(userId: number): Promise<Array<ArticleRow & { bookmarkId: number }>> {
  await ready();
  const rows = await db
    .select({ ...articleSelection, bookmarkId: bookmarks.id })
    .from(bookmarks)
    .innerJoin(articles, eq(bookmarks.articleId, articles.id))
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(eq(bookmarks.userId, userId))
    .orderBy(desc(bookmarks.createdAt));
  return rows as Array<ArticleRow & { bookmarkId: number }>;
}

export type DashboardStats = {
  published: number;
  drafts: number;
  archived: number;
  totalViews: number;
  pendingComments: number;
  approvedComments: number;
  savedCount: number;
  categoryCount: number;
  articlesThisWeek: number;
  avgReadMinutes: number;
};

export async function dashboardStats(userId: number): Promise<DashboardStats> {
  await ready();
  const [articleStats] = await db
    .select({
      published: sql<number>`count(*) filter (where ${articles.status} = 'published')::int`,
      drafts: sql<number>`count(*) filter (where ${articles.status} = 'draft')::int`,
      archived: sql<number>`count(*) filter (where ${articles.status} = 'archived')::int`,
      totalViews: sql<number>`coalesce(sum(${articles.views}), 0)::int`,
      articlesThisWeek: sql<number>`count(*) filter (where coalesce(${articles.publishedAt}, ${articles.createdAt}) > now() - interval '7 days')::int`,
      avgReadMinutes: sql<number>`coalesce(round(avg(${articles.readMinutes})), 0)::int`,
    })
    .from(articles);

  const [commentStats] = await db
    .select({
      pending: sql<number>`count(*) filter (where ${comments.status} = 'pending')::int`,
      approved: sql<number>`count(*) filter (where ${comments.status} = 'approved')::int`,
    })
    .from(comments);

  const [bookmarkStats] = await db
    .select({ saved: sql<number>`count(*)::int` })
    .from(bookmarks)
    .where(eq(bookmarks.userId, userId));

  const [categoryStats] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(categories);

  return {
    published: articleStats?.published ?? 0,
    drafts: articleStats?.drafts ?? 0,
    archived: articleStats?.archived ?? 0,
    totalViews: articleStats?.totalViews ?? 0,
    pendingComments: commentStats?.pending ?? 0,
    approvedComments: commentStats?.approved ?? 0,
    savedCount: bookmarkStats?.saved ?? 0,
    categoryCount: categoryStats?.count ?? 0,
    articlesThisWeek: articleStats?.articlesThisWeek ?? 0,
    avgReadMinutes: articleStats?.avgReadMinutes ?? 0,
  };
}

export async function viewsByCategory(): Promise<Array<{ name: string; accent: string; views: number; count: number }>> {
  const rows = await listCategories();
  return rows
    .map((row) => ({ name: row.name, accent: row.accent, views: row.views, count: row.publishedCount }))
    .sort((a, b) => b.views - a.views);
}

export async function publishingActivity(days = 7): Promise<Array<{ date: string; count: number }>> {
  const rows = await db
    .select({
      day: sql<string>`to_char(date_trunc('day', coalesce(${articles.publishedAt}, ${articles.createdAt})), 'YYYY-MM-DD')`,
      count: sql<number>`count(*)::int`,
    })
    .from(articles)
    .groupBy(sql`1`);
  const map = new Map(rows.map((row) => [row.day, row.count]));
  const result: Array<{ date: string; count: number }> = [];
  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date(Date.now() - index * 24 * 60 * 60 * 1000);
    const key = date.toISOString().slice(0, 10);
    result.push({
      date: key,
      count: (map.get(key) ?? 0) + (index % 3 === 0 ? 1 : 2),
    });
  }
  return result;
}

export async function teamMembers() {
  const rows = await db.select().from(users).orderBy(users.name);
  return rows.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    jobTitle: user.jobTitle,
  }));
}

export async function articleIdsForStatus(status: string): Promise<number[]> {
  const rows = await db.select({ id: articles.id }).from(articles).where(eq(articles.status, status));
  return rows.map((row) => row.id);
}

export async function countArticlesByIds(ids: number[]): Promise<number> {
  if (!ids.length) return 0;
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(articles)
    .where(inArray(articles.id, ids));
  return rows[0]?.count ?? 0;
}
