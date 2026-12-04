import Link from "next/link";
import { ArticleCard } from "@/components/public/article-card";
import { Icon } from "@/components/icons";
import { EmptyState, SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { bookmarkedIds, listArticles, listCategories } from "@/lib/queries";
import { cn } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Search the archive" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const [user, categories, results] = await Promise.all([
    getCurrentUser(),
    listCategories(),
    listArticles({ status: "published", search: q, categorySlug: category || undefined, limit: 40 }),
  ]);
  const saved = user ? new Set(await bookmarkedIds(user.id)) : new Set<number>();
  const isAuth = Boolean(user);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
        <SectionLabel>The archive</SectionLabel>
        <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
          {q ? <>Results for “{q}”</> : "Search every KavoraNews story"}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {results.length} {results.length === 1 ? "story" : "stories"} in the archive
          {category ? ` · ${categories.find((item) => item.slug === category)?.name ?? category}` : ""}
        </p>
        <form action="/search" method="get" className="mt-5 flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-line-strong bg-paper px-3.5 py-2.5">
            <Icon name="search" className="h-4 w-4 text-ink-muted" />
            <input
              name="q"
              defaultValue={q}
              placeholder="Try “tourism”, “cricket” or a reporter’s name"
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink-muted"
            />
          </div>
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <button
            type="submit"
            className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-accent"
          >
            Search
          </button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/search${q ? `?q=${encodeURIComponent(q)}` : ""}`}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              !category ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-soft hover:border-ink hover:text-ink",
            )}
          >
            All sections
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={`/search?category=${item.slug}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                category === item.slug
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong text-ink-soft hover:border-ink hover:text-ink",
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-7">
        {results.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                saved={saved.has(article.id)}
                isAuthenticated={isAuth}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="search"
            title="Nothing matched that search"
            description="Try a shorter query, a reporter's name, or browse a section instead. New reporting lands every weekday."
            action={{ label: "Back to the front page", href: "/" }}
          />
        )}
      </div>
    </div>
  );
}
