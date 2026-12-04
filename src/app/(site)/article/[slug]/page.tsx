import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { ArticleCard, CategoryChip } from "@/components/public/article-card";
import { BookmarkButton } from "@/components/public/bookmark-button";
import { CommentForm } from "@/components/public/comment-form";
import { ReadingProgress } from "@/components/public/reading-progress";
import { Icon } from "@/components/icons";
import { Avatar, Breadcrumb, SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { bookmarkedIds, commentsForArticle, getArticleBySlug, relatedArticles } from "@/lib/queries";
import { formatDate, formatNumber, relativeTime, toParagraphs } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug).catch(() => null);
  if (!article) return { title: "Story not found" };
  return { title: article.title, description: article.excerpt };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [article, user] = await Promise.all([getArticleBySlug(slug), getCurrentUser()]);
  if (!article) notFound();
  if (article.status !== "published" && !user) notFound();

  const [savedSet, comments, related] = await Promise.all([
    user ? bookmarkedIds(user.id) : Promise.resolve([] as number[]),
    commentsForArticle(article.id),
    relatedArticles(article, 3),
  ]);

  await db
    .update(articles)
    .set({ views: sql`${articles.views} + 1` })
    .where(eq(articles.id, article.id))
    .catch(() => undefined);

  const paragraphs = toParagraphs(article.content);
  const isAuth = Boolean(user);

  return (
    <div>
      <ReadingProgress />
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: article.categoryName ?? "News", href: `/category/${article.categorySlug ?? ""}` },
            { label: article.title },
          ]}
        />
      </div>

      <article className="mx-auto mt-5 max-w-7xl px-4">
        {article.status !== "published" ? (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-gold/30 bg-gold-soft px-4 py-3 text-xs font-semibold text-gold">
            <Icon name="eye" className="h-4 w-4" />
            Preview mode — this story is a {article.status} and is not visible to readers.
          </div>
        ) : null}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryChip name={article.categoryName ?? "News"} accent={article.categoryAccent} />
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                {formatDate(article.publishedAt ?? article.createdAt)} · {article.readMinutes} min read
              </span>
            </div>
            <h1 className="font-display mt-3 max-w-4xl text-[2rem] leading-[1.08] text-ink sm:text-[2.9rem]">
              {article.title}
            </h1>
            <p className="mt-3 max-w-3xl text-[1.02rem] leading-relaxed text-ink-soft sm:text-lg">{article.excerpt}</p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
              <div className="flex items-center gap-3">
                <Avatar name={article.authorName} />
                <div>
                  <p className="text-sm font-semibold text-ink">{article.authorName}</p>
                  <p className="text-[11px] text-ink-muted">
                    KavoraNews · {formatNumber(article.views)} reads · {relativeTime(article.publishedAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BookmarkButton
                  articleId={article.id}
                  initialSaved={savedSet.includes(article.id)}
                  isAuthenticated={isAuth}
                  variant="pill"
                />
                <a
                  href={`mailto:?subject=${encodeURIComponent(article.title)}`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-ink-soft transition hover:border-ink hover:text-ink"
                  aria-label="Share by email"
                >
                  <Icon name="mail" className="h-4 w-4" />
                </a>
              </div>
            </div>

            <figure className="mt-6">
              <div className="overflow-hidden rounded-2xl bg-paper-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={article.imageUrl} alt="" className="aspect-[16/9] w-full object-cover" />
              </div>
              <figcaption className="mt-2 text-[11px] text-ink-muted">
                {article.categoryName ?? "KavoraNews"} coverage · Photo: Pexels
              </figcaption>
            </figure>

            <div className="prose-kavora mt-7 max-w-[44rem]">
              {paragraphs.map((block, index) => {
                if (block.type === "heading") {
                  return (
                    <h2 key={index} className="font-display mt-8 mb-3 text-2xl text-ink">
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "quote") {
                  return (
                    <blockquote
                      key={index}
                      className="my-6 border-l-2 border-accent pl-4 text-lg italic leading-relaxed text-ink-soft"
                    >
                      {block.text}
                    </blockquote>
                  );
                }
                return <p key={index}>{block.text}</p>;
              })}
            </div>

            {article.tags.length ? (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Filed under</span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-line-strong bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:border-ink hover:text-ink"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <section className="mt-10" id="comments">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div>
                  <SectionLabel>The conversation</SectionLabel>
                  <h2 className="font-display mt-1 text-2xl text-ink">
                    Reader comments <span className="text-ink-muted">({comments.length})</span>
                  </h2>
                </div>
              </div>
              <div className="mt-4">
                <CommentForm articleId={article.id} />
              </div>
              <div className="mt-5 space-y-3">
                {comments.length ? (
                  comments.map((comment) => (
                    <div key={comment.id} className="rounded-xl border border-line bg-surface p-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={comment.authorName} className="h-7 w-7 text-[10px]" />
                        <p className="text-sm font-semibold text-ink">{comment.authorName}</p>
                        <span className="text-[11px] text-ink-muted">{relativeTime(comment.createdAt)}</span>
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald">
                          <Icon name="check" className="h-3 w-3" /> Verified
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{comment.body}</p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-line-strong bg-surface/60 px-4 py-6 text-center text-sm text-ink-muted">
                    No comments yet — be the first to weigh in.
                  </p>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <SectionLabel>About the writer</SectionLabel>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={article.authorName} className="h-11 w-11 text-sm" />
                <div>
                  <p className="text-sm font-semibold text-ink">{article.authorName}</p>
                  <p className="text-[11px] text-ink-muted">KavoraNews newsroom</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                Reporting for KavoraNews from Colombo. This story is part of our reader-funded coverage.
              </p>
              <Link
                href="/signup"
                className="mt-4 flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
              >
                <Icon name="sparkles" className="h-3.5 w-3.5" /> Support the newsroom
              </Link>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <SectionLabel>Read next</SectionLabel>
              <div className="mt-2 divide-y divide-line">
                {related.map((item) => (
                  <div key={item.id} className="py-3 first:pt-1">
                    <ArticleCard article={item} variant="compact" saved={savedSet.includes(item.id)} isAuthenticated={isAuth} />
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-14 border-t border-line pt-8">
          <SectionLabel>More from {article.categoryName ?? "KavoraNews"}</SectionLabel>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ArticleCard
                key={item.id}
                article={item}
                variant="feature"
                saved={savedSet.includes(item.id)}
                isAuthenticated={isAuth}
              />
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}
