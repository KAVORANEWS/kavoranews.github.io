import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArticleCard } from "@/components/public/article-card";
import { Icon } from "@/components/icons";
import { Breadcrumb, EmptyState, SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { bookmarkedIds, listArticles, listCategories } from "@/lib/queries";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const categories = await listCategories().catch(() => []);
  const category = categories.find((item) => item.slug === slug);
  return { title: category ? category.name : "Section not found" };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const categories = await listCategories();
  const category = categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const [user, articles] = await Promise.all([
    getCurrentUser(),
    listArticles({ status: "published", categorySlug: slug, limit: 24 }),
  ]);
  const saved = user ? new Set(await bookmarkedIds(user.id)) : new Set<number>();
  const isAuth = Boolean(user);
  const lead = articles[0];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: category.name }]} />

      <header
        className="mt-4 overflow-hidden rounded-2xl border border-line p-6 sm:p-8"
        style={{ background: `linear-gradient(135deg, ${category.accent}14, #fffdf9 65%)` }}
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <span
              className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ backgroundColor: `${category.accent}1f`, color: category.accent }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: category.accent }} />
              Section
            </span>
            <h1 className="font-display mt-2 text-4xl text-ink sm:text-5xl">{category.name}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">{category.description}</p>
          </div>
          <div className="flex gap-5 text-center">
            <div>
              <p className="font-display text-2xl text-ink">{formatNumber(category.publishedCount)}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Stories</p>
            </div>
            <div>
              <p className="font-display text-2xl text-ink">{formatNumber(category.views)}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Reads</p>
            </div>
          </div>
        </div>
      </header>

      {articles.length ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_19rem]">
          <div className="space-y-7">
            {lead ? (
              <ArticleCard article={lead} variant="hero" saved={saved.has(lead.id)} isAuthenticated={isAuth} />
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              {articles.slice(1).map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  saved={saved.has(article.id)}
                  isAuthenticated={isAuth}
                />
              ))}
            </div>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <SectionLabel>Other sections</SectionLabel>
              <div className="mt-3 space-y-1">
                {categories
                  .filter((item) => item.slug !== slug)
                  .map((item) => (
                    <Link
                      key={item.id}
                      href={`/category/${item.slug}`}
                      className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.accent }} />
                        {item.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">{item.publishedCount}</span>
                    </Link>
                  ))}
              </div>
            </div>
            <Link
              href="/search"
              className="flex items-center justify-between rounded-2xl border border-line bg-ink p-5 text-paper shadow-card transition hover:bg-accent"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-paper/60">Archive</p>
                <p className="font-display mt-1 text-lg">Search every story</p>
              </div>
              <Icon name="arrowRight" className="h-5 w-5" />
            </Link>
          </aside>
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon="folder"
            title={`No ${category.name.toLowerCase()} stories yet`}
            description="This section is ready and waiting for its first filing. The desk publishes new reporting every weekday."
            action={{ label: "Browse all stories", href: "/search" }}
          />
        </div>
      )}
    </div>
  );
}
