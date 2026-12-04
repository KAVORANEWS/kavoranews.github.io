import Link from "next/link";
import { ArticleCard } from "@/components/public/article-card";
import { NewsletterForm } from "@/components/public/newsletter-form";
import { NewsTicker } from "@/components/public/news-ticker";
import { Icon } from "@/components/icons";
import { EmptyState, SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { bookmarkedIds, listArticles, listCategories } from "@/lib/queries";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  const [categories, published] = await Promise.all([
    listCategories(),
    listArticles({ status: "published", limit: 30 }),
  ]);
  const saved = user ? new Set(await bookmarkedIds(user.id)) : new Set<number>();

  const lead = published.find((article) => article.featured) ?? published[0];
  const topShelf = published.filter((article) => article.id !== lead?.id).slice(0, 3);
  const latest = published.filter((article) => article.id !== lead?.id).slice(0, 6);
  const trending = [...published].sort((a, b) => b.views - a.views).slice(0, 5);
  const editorPick = published.find((article) => article.id !== lead?.id && article.imageUrl) ?? published[1];
  const spotlights = categories.slice(0, 3);

  const isAuth = Boolean(user);
  const totalViews = published.reduce((sum, article) => sum + article.views, 0);

  return (
    <div>
      <NewsTicker headlines={published.slice(0, 6).map((a) => ({ title: a.title, slug: a.slug }))} />

      <div className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8">
        {!lead ? (
          <EmptyState
            icon="article"
            title="The newsroom is warming up"
            description="No stories have been published yet. Sign in to the dashboard and file the first front page."
            action={{ label: "Open the newsroom", href: "/dashboard" }}
          />
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
              <ArticleCard
                article={lead}
                variant="hero"
                saved={saved.has(lead.id)}
                isAuthenticated={isAuth}
                className="min-h-[22rem]"
              />

              <aside className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <SectionLabel>Top shelf</SectionLabel>
                  <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> Updated now
                  </span>
                </div>
                <div className="mt-3 divide-y divide-line">
                  {topShelf.map((article) => (
                    <div key={article.id} className="py-3 first:pt-2">
                      <ArticleCard
                        article={article}
                        variant="compact"
                        saved={saved.has(article.id)}
                        isAuthenticated={isAuth}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-ink p-4 text-paper">
                  <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-paper/60">
                    <Icon name="trending" className="h-3.5 w-3.5" /> Readers this week
                  </p>
                  <p className="font-display mt-1 text-2xl">{formatNumber(totalViews)}</p>
                  <p className="mt-1 text-[11px] text-paper/60">
                    across {published.length} published {published.length === 1 ? "story" : "stories"} ·{" "}
                    {categories.length} sections
                  </p>
                </div>
              </aside>
            </div>

            <nav aria-label="Browse sections" className="mt-6 flex gap-2 overflow-x-auto pb-1">
              <Link
                href="/search"
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink"
              >
                <Icon name="layers" className="h-3.5 w-3.5" /> All stories
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="group flex shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.accent }} />
                  {category.name}
                  <span className="text-[10px] text-ink-muted">{category.publishedCount}</span>
                </Link>
              ))}
            </nav>

            <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_20rem]">
              <section id="latest">
                <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
                  <div>
                    <SectionLabel>The latest</SectionLabel>
                    <h2 className="font-display mt-1.5 text-3xl text-ink">Fresh from the desk</h2>
                  </div>
                  <Link href="/search" className="hidden items-center gap-1.5 text-xs font-semibold text-ink-soft transition hover:text-accent sm:flex">
                    All reporting <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="divide-y divide-line">
                  {latest.length ? (
                    latest.map((article) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        variant="row"
                        saved={saved.has(article.id)}
                        isAuthenticated={isAuth}
                        className="py-5"
                      />
                    ))
                  ) : (
                    <p className="py-8 text-sm text-ink-muted">More reporting is on the way.</p>
                  )}
                </div>
              </section>

              <aside className="space-y-5">
                <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <SectionLabel>Most read</SectionLabel>
                    <Icon name="trending" className="h-4 w-4 text-accent" />
                  </div>
                  <div className="mt-2 divide-y divide-line">
                    {trending.map((article, index) => (
                      <ArticleCard key={article.id} article={article} variant="ranked" rank={index + 1} />
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-ink bg-ink p-5 text-paper shadow-card">
                  <SectionLabel className="text-accent">The Kavora Brief</SectionLabel>
                  <h3 className="font-display mt-2 text-xl leading-snug text-white">
                    The island&apos;s news, in one sharp email.
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-paper/70">
                    Six stories and one chart, delivered every weekday at 6.30am.
                  </p>
                  <div className="mt-4">
                    <NewsletterForm compact />
                  </div>
                </div>

                {editorPick ? (
                  <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                    <SectionLabel>Editor&apos;s pick</SectionLabel>
                    <Link href={`/article/${editorPick.slug}`} className="group mt-3 block">
                      <div className="overflow-hidden rounded-xl">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={editorPick.imageUrl}
                          alt=""
                          className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <h3 className="font-display mt-3 text-lg leading-snug text-ink transition group-hover:text-accent">
                        {editorPick.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{editorPick.excerpt}</p>
                    </Link>
                  </div>
                ) : null}
              </aside>
            </div>

            <section className="mt-12">
              <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
                <div>
                  <SectionLabel>Section spotlights</SectionLabel>
                  <h2 className="font-display mt-1.5 text-2xl text-ink">Go deeper on the beats</h2>
                </div>
              </div>
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                {spotlights.map((category) => {
                  const items = published.filter((article) => article.categoryId === category.id).slice(0, 3);
                  return (
                    <div key={category.id} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]"
                          style={{ backgroundColor: `${category.accent}18`, color: category.accent }}
                        >
                          {category.name}
                        </span>
                        <Link
                          href={`/category/${category.slug}`}
                          className="text-[11px] font-semibold text-ink-muted transition hover:text-accent"
                        >
                          {category.publishedCount} stories
                        </Link>
                      </div>
                      <div className="mt-3 divide-y divide-line">
                        {items.length ? (
                          items.map((article) => (
                            <div key={article.id} className="py-2.5 first:pt-0">
                              <ArticleCard
                                article={article}
                                variant="compact"
                                saved={saved.has(article.id)}
                                isAuthenticated={isAuth}
                              />
                            </div>
                          ))
                        ) : (
                          <p className="py-4 text-xs text-ink-muted">No stories in this section yet.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-12 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-ink via-ink to-[#1c2736] p-6 text-paper sm:p-8">
              <div className="grid gap-6 sm:grid-cols-[1.4fr_1fr] sm:items-center">
                <div>
                  <SectionLabel className="text-accent">Install KavoraNews</SectionLabel>
                  <h2 className="font-display mt-2 text-2xl leading-tight text-white sm:text-3xl">
                    A newsroom in your pocket — and on your desktop.
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/70">
                    KavoraNews installs as a full-screen app on Android and Windows. Same reporting, same reading
                    list, no app store required.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/install"
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
                    >
                      <Icon name="download" className="h-4 w-4" /> Installation guide
                    </Link>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:border-white"
                    >
                      <Icon name="dashboard" className="h-4 w-4" /> Open dashboard
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                    <Icon name="download" className="mx-auto h-5 w-5 text-accent" />
                    <p className="mt-2 text-xs font-semibold text-white">Android</p>
                    <p className="mt-0.5 text-[11px] text-paper/60">Chrome → Install app</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                    <Icon name="globe" className="mx-auto h-5 w-5 text-accent" />
                    <p className="mt-2 text-xs font-semibold text-white">Windows</p>
                    <p className="mt-0.5 text-[11px] text-paper/60">Edge → Install app</p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
