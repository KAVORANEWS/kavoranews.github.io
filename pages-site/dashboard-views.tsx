import { useMemo, useState, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";
import { Avatar, EmptyState, Link, SectionLabel, Spinner, StatCard, StatusPill, cn, useToast } from "./ui";
import {
  formatDate,
  formatNumber,
  getPublishingActivity,
  readingTime,
  relativeTime,
  slugify,
  type Article,
  type Category,
  type Comment,
  type EnrichedArticle,
  type SafeUser,
  type StoreData,
} from "./store";
import type { BeforeInstallPromptEvent } from "./public-views";

export function DashboardShell({
  user,
  pathname,
  pendingComments,
  drafts,
  savedCount,
  onLogout,
  onNavigate,
  children,
}: {
  user: SafeUser;
  pathname: string;
  pendingComments: number;
  drafts: number;
  savedCount: number;
  onLogout: () => void;
  onNavigate: (path: string) => void;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");
  const toast = useToast();

  const nav: Array<{ label: string; href: string; icon: IconName; badge?: number; exact?: boolean }> = [
    { label: "Overview", href: "/dashboard", icon: "dashboard", exact: true },
    { label: "Stories", href: "/dashboard/articles", icon: "article", badge: drafts },
    { label: "Sections", href: "/dashboard/categories", icon: "folder" },
    { label: "Comments", href: "/dashboard/comments", icon: "comment", badge: pendingComments },
    { label: "Reading list", href: "/dashboard/bookmarks", icon: "bookmark", badge: savedCount },
    { label: "Settings", href: "/dashboard/settings", icon: "settings" },
  ];

  function isActive(item: (typeof nav)[number]) {
    return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  const activeLabel = nav.find((item) => isActive(item))?.label ?? "Newsroom";

  function handleQuickSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = quickQuery.trim();
    onNavigate(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <div className="min-h-screen bg-paper">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[17rem] flex-col bg-ink text-paper transition-transform duration-300 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="font-display grid h-9 w-9 place-items-center rounded-lg bg-accent text-lg font-semibold text-white">
              K
            </span>
            <span className="font-display text-xl text-white">
              Kavora<span className="text-accent">News</span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid h-8 w-8 place-items-center rounded-lg text-paper/60 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close menu"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-4 mb-4 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-paper/40">Newsroom</p>
          <p className="mt-0.5 flex items-center gap-2 text-sm font-semibold text-white">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald" />
            Colombo desk · live
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3">
          <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-paper/35">Workspace</p>
          <div className="space-y-0.5">
            {nav.map((item) => {
              const active = isActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    active
                      ? "bg-accent text-white shadow-[0_8px_24px_-12px_rgba(217,72,42,0.9)]"
                      : "text-paper/65 hover:bg-white/[0.07] hover:text-white",
                  )}
                >
                  <Icon
                    name={item.icon}
                    className={cn("h-4.5 w-4.5 shrink-0", active ? "text-white" : "text-paper/45 group-hover:text-paper/80")}
                  />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span
                      className={cn(
                        "min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold",
                        active ? "bg-white/20 text-white" : "bg-white/10 text-paper/70",
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>

          <p className="mt-5 px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-paper/35">Quick actions</p>
          <div className="space-y-0.5">
            <Link
              href="/dashboard/articles/new"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-paper/65 transition hover:bg-white/[0.07] hover:text-white"
            >
              <Icon name="plus" className="h-4.5 w-4.5 text-paper/45" /> File a new story
            </Link>
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-paper/65 transition hover:bg-white/[0.07] hover:text-white"
            >
              <Icon name="external" className="h-4.5 w-4.5 text-paper/45" /> View live site
            </Link>
          </div>
        </nav>

        <div className="mt-4 border-t border-white/10 p-3">
          <div className="flex items-center gap-3 rounded-xl px-2 py-2">
            <Avatar name={user.name} className="h-9 w-9 bg-accent text-xs" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{user.name}</p>
              <p className="truncate text-[11px] text-paper/50">{user.jobTitle}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onLogout();
                toast.push("Signed out of the newsroom.");
              }}
              className="grid h-8 w-8 place-items-center rounded-lg text-paper/50 transition hover:bg-white/10 hover:text-white"
              aria-label="Sign out"
              title="Sign out"
            >
              <Icon name="logout" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {open ? (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-ink/50 backdrop-blur-sm lg:hidden"
        />
      ) : null}

      <div className="lg:pl-[17rem]">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-lg border border-line-strong bg-surface text-ink lg:hidden"
              aria-label="Open navigation"
            >
              <Icon name="menu" className="h-4 w-4" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted">Dashboard</p>
              <h1 className="font-display text-lg leading-tight text-ink">{activeLabel}</h1>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <form
                onSubmit={handleQuickSearch}
                className="hidden items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5 md:flex"
              >
                <Icon name="search" className="h-3.5 w-3.5 text-ink-muted" />
                <input
                  value={quickQuery}
                  onChange={(event) => setQuickQuery(event.target.value)}
                  placeholder="Search the archive…"
                  className="w-40 bg-transparent text-xs outline-none placeholder:text-ink-muted"
                />
              </form>
              <Link
                href="/dashboard/articles/new"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
              >
                <Icon name="plus" className="h-3.5 w-3.5" /> <span className="hidden sm:inline">New story</span>
              </Link>
              <Link
                href="/dashboard/comments"
                className="relative grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-ink-soft transition hover:border-ink hover:text-ink"
                aria-label="Comment moderation"
              >
                <Icon name="comment" className="h-4 w-4" />
                {pendingComments > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[9px] font-bold text-white">
                    {pendingComments}
                  </span>
                ) : null}
              </Link>
              <Link href="/dashboard/settings" aria-label="Account settings">
                <Avatar name={user.name} className="h-9 w-9 bg-ink text-[11px]" />
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}

export function DashboardOverview({
  user,
  store,
  articles,
}: {
  user: SafeUser;
  store: StoreData;
  articles: EnrichedArticle[];
}) {
  const published = articles.filter((a) => a.status === "published");
  const drafts = articles.filter((a) => a.status === "draft");
  const archived = articles.filter((a) => a.status === "archived");
  const totalViews = articles.reduce((sum, a) => sum + a.views, 0);
  const avgRead = articles.length
    ? Math.round(articles.reduce((sum, a) => sum + a.readMinutes, 0) / articles.length)
    : 0;
  const pending = store.comments.filter((c) => c.status === "pending");
  const approvedCount = store.comments.filter((c) => c.status === "approved").length;
  const userBookmarks = store.bookmarks
    .filter((b) => b.userId === user.id)
    .map((b) => articles.find((a) => a.id === b.articleId))
    .filter((item): item is EnrichedArticle => Boolean(item));
  const articlesThisWeek = articles.filter(
    (a) => Date.now() - new Date(a.publishedAt ?? a.createdAt).getTime() < 7 * 86_400_000,
  ).length;
  const activity = getPublishingActivity(store, 7);
  const maxActivity = Math.max(...activity.map((d) => d.count), 1);
  const categoryStats = store.categories
    .map((cat) => ({
      ...cat,
      views: articles.filter((a) => a.categoryId === cat.id).reduce((s, a) => s + a.views, 0),
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);
  const maxViews = Math.max(...categoryStats.map((c) => c.views), 1);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Newsroom overview</SectionLabel>
          <h2 className="font-display mt-1.5 text-3xl text-ink sm:text-4xl">
            {greeting}, {user.name.split(" ")[0]}.
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {articlesThisWeek} {articlesThisWeek === 1 ? "story" : "stories"} moved this week · {pending.length} awaiting
            moderation.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/articles/new"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
          >
            <Icon name="plus" className="h-3.5 w-3.5" /> File a story
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink"
          >
            <Icon name="external" className="h-3.5 w-3.5" /> View live site
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Published"
          value={formatNumber(published.length)}
          hint={`${articlesThisWeek} added in the last 7 days`}
          icon="article"
          tone="emerald"
        />
        <StatCard
          label="Total reads"
          value={formatNumber(totalViews)}
          hint={`Avg. ${avgRead} min read time`}
          icon="eye"
          tone="accent"
        />
        <StatCard
          label="Drafts in progress"
          value={formatNumber(drafts.length)}
          hint={`${archived.length} archived`}
          icon="pencil"
          tone="gold"
        />
        <StatCard
          label="Comments pending"
          value={formatNumber(pending.length)}
          hint={`${approvedCount} approved to date`}
          icon="comment"
          tone="default"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card lg:col-span-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <SectionLabel>Publishing rhythm</SectionLabel>
              <h3 className="font-display mt-1 text-xl text-ink">Last seven days</h3>
            </div>
            <span className="rounded-full bg-paper-2 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-soft">
              {articlesThisWeek} this week
            </span>
          </div>
          <div className="mt-5 flex h-40 items-end gap-2 sm:gap-3">
            {activity.map((day) => (
              <div key={day.date} className="group flex flex-1 flex-col items-center gap-2">
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-t-md bg-gradient-to-t from-ink to-[#37475c] transition-all group-hover:from-accent group-hover:to-accent/70"
                    style={{ height: `${Math.max(8, (day.count / maxActivity) * 100)}%` }}
                  />
                  <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100">
                    {day.count}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-ink-muted">
                  {new Date(day.date).toLocaleDateString("en-GB", { weekday: "short" })}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-3 text-[11px] text-ink-muted">
            <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-ink" /> Stories touched</span>
            <span className="flex items-center gap-1.5"><Icon name="clock" className="h-3 w-3" /> Includes drafts & edits</span>
            <Link href="/dashboard/articles" className="ml-auto font-semibold text-accent hover:underline">
              Open story desk
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-start justify-between">
            <div>
              <SectionLabel>Moderation</SectionLabel>
              <h3 className="font-display mt-1 text-xl text-ink">Needs attention</h3>
            </div>
            <Icon name="comment" className="h-4.5 w-4.5 text-accent" />
          </div>
          {pending.length ? (
            <div className="mt-3 divide-y divide-line">
              {pending.slice(0, 3).map((comment) => {
                const targetArticle = articles.find((a) => a.id === comment.articleId);
                return (
                  <Link key={comment.id} href="/dashboard/comments" className="block py-3 transition hover:opacity-80">
                    <p className="flex items-center gap-2 text-[11px] font-semibold text-ink-soft">
                      <Avatar name={comment.authorName} className="h-5 w-5 text-[8px]" />
                      {comment.authorName}
                      <span className="ml-auto font-normal text-ink-muted">{relativeTime(comment.createdAt)}</span>
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">{comment.body}</p>
                    <p className="mt-1 line-clamp-1 text-[10px] text-ink-muted">
                      on {targetArticle?.title ?? "Article"}
                    </p>
                  </Link>
                );
              })}
              <Link
                href="/dashboard/comments"
                className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-paper-2 py-2 text-xs font-semibold text-ink transition hover:bg-ink hover:text-paper"
              >
                Review all {pending.length} <Icon name="arrowRight" className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-line-strong bg-paper/60 px-4 py-8 text-center">
              <Icon name="check" className="mx-auto h-6 w-6 text-emerald" />
              <p className="mt-2 text-sm font-semibold text-ink">Queue is clear</p>
              <p className="mt-0.5 text-xs text-ink-muted">Every reader comment has been reviewed.</p>
            </div>
          )}
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-line bg-surface shadow-card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div>
              <SectionLabel>Story desk</SectionLabel>
              <h3 className="font-display mt-0.5 text-lg text-ink">Recently updated</h3>
            </div>
            <Link href="/dashboard/articles" className="text-xs font-semibold text-accent hover:underline">
              View all
            </Link>
          </div>
          {articles.length ? (
            <div className="divide-y divide-line">
              {articles.slice(0, 5).map((article) => (
                <div key={article.id} className="flex items-center gap-3 px-4 py-3 transition hover:bg-paper/60">
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-paper-2">
                    <img src={article.imageUrl} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/articles/${article.id}/edit`}
                      className="line-clamp-1 text-sm font-semibold text-ink transition hover:text-accent"
                    >
                      {article.title}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                      <span>{article.categoryName ?? "Unfiled"}</span>
                      <span className="h-1 w-1 rounded-full bg-line-strong" />
                      <span>{article.authorName}</span>
                      <span className="h-1 w-1 rounded-full bg-line-strong" />
                      <span>{formatDate(article.updatedAt)}</span>
                    </p>
                  </div>
                  <StatusPill status={article.status} className="hidden sm:inline-flex" />
                  <Link
                    href={`/article/${article.slug}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-ink hover:text-ink"
                    aria-label="View story"
                  >
                    <Icon name="eye" className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                icon="article"
                title="No stories yet"
                description="File your first story to see it appear here."
                action={{ label: "File a story", href: "/dashboard/articles/new" }}
              />
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <SectionLabel>Sections</SectionLabel>
              <h3 className="font-display mt-0.5 text-lg text-ink">Reads by section</h3>
            </div>
            <Link href="/dashboard/categories" className="text-xs font-semibold text-accent hover:underline">
              Manage
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {categoryStats.map((category) => (
              <div key={category.id}>
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-ink-soft">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.accent }} />
                    {category.name}
                  </span>
                  <span className="font-semibold text-ink">{formatNumber(category.views)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.max(4, (category.views / maxViews) * 100)}%`, backgroundColor: category.accent }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-line pt-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-muted">Reading list</p>
            {userBookmarks.length ? (
              <div className="mt-2 space-y-2">
                {userBookmarks.slice(0, 2).map((item) => (
                  <Link
                    key={item.id}
                    href={`/article/${item.slug}`}
                    className="block text-xs font-medium leading-snug text-ink-soft transition hover:text-accent"
                  >
                    {item.title}
                  </Link>
                ))}
                <Link
                  href="/dashboard/bookmarks"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
                >
                  {userBookmarks.length} saved <Icon name="arrowRight" className="h-3 w-3" />
                </Link>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-ink-muted">Stories you bookmark will appear here.</p>
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <SectionLabel>The desk</SectionLabel>
            <h3 className="font-display mt-0.5 text-lg text-ink">Who&apos;s on the roster</h3>
          </div>
          <Link
            href="/dashboard/settings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-accent"
          >
            <Icon name="settings" className="h-3.5 w-3.5" /> Account settings
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {store.users.map((member) => (
            <div key={member.id} className="flex items-center gap-3 rounded-xl border border-line bg-paper/60 p-3">
              <Avatar name={member.name} className="h-9 w-9 bg-ink text-[11px]" />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{member.name}</p>
                <p className="truncate text-[10px] text-ink-muted">{member.jobTitle}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const ARTICLE_TABS = ["all", "published", "draft", "archived"] as const;

export function DashboardArticles({
  articles,
  onToggleStatus,
  onDelete,
}: {
  articles: EnrichedArticle[];
  onToggleStatus: (id: number) => void;
  onDelete: (id: number) => void;
}) {
  const [tab, setTab] = useState<(typeof ARTICLE_TABS)[number]>("all");
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<EnrichedArticle | null>(null);
  const toast = useToast();

  const counts = useMemo(
    () => ({
      all: articles.length,
      published: articles.filter((a) => a.status === "published").length,
      draft: articles.filter((a) => a.status === "draft").length,
      archived: articles.filter((a) => a.status === "archived").length,
    }),
    [articles],
  );

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesTab = tab === "all" || article.status === tab;
      const matchesQuery =
        !term ||
        article.title.toLowerCase().includes(term) ||
        article.authorName.toLowerCase().includes(term) ||
        (article.categoryName ?? "").toLowerCase().includes(term);
      return matchesTab && matchesQuery;
    });
  }, [articles, tab, query]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Editorial</SectionLabel>
          <h2 className="font-display mt-1.5 text-3xl text-ink">Story desk</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Every filing across the newsroom — publish, unpublish or revise without leaving this page.
          </p>
        </div>
        <Link
          href="/dashboard/articles/new"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> File a new story
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
          {ARTICLE_TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-semibold capitalize transition",
                tab === item ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-2 hover:text-ink",
              )}
            >
              {item === "all" ? "All stories" : item === "draft" ? "Drafts" : item}
              <span className={cn("ml-1.5 text-[10px]", tab === item ? "text-paper/60" : "text-ink-muted")}>
                {counts[item]}
              </span>
            </button>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5">
          <Icon name="search" className="h-3.5 w-3.5 text-ink-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter stories…"
            className="w-36 bg-transparent text-xs outline-none placeholder:text-ink-muted sm:w-48"
          />
          {query ? (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear filter">
              <Icon name="close" className="h-3 w-3 text-ink-muted" />
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length ? (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <div className="hidden grid-cols-[minmax(0,1fr)_10rem_7rem_6rem_9rem] items-center gap-3 border-b border-line bg-paper-2/60 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted lg:grid">
            <span>Story</span>
            <span>Section</span>
            <span>Status</span>
            <span className="text-right">Reads</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-line">
            {filtered.map((article) => (
              <div
                key={article.id}
                className="grid gap-3 px-4 py-3 transition hover:bg-paper/60 lg:grid-cols-[minmax(0,1fr)_10rem_7rem_6rem_9rem] lg:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-paper-2">
                    <img src={article.imageUrl} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/articles/${article.id}/edit`}
                      className="line-clamp-1 text-sm font-semibold text-ink transition hover:text-accent"
                    >
                      {article.title}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                      <span>{article.authorName}</span>
                      <span className="h-1 w-1 rounded-full bg-line-strong" />
                      <span>edited {relativeTime(article.updatedAt)}</span>
                      {article.featured ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-accent">
                          <Icon name="spark" className="h-2.5 w-2.5" /> Lead
                        </span>
                      ) : null}
                    </p>
                  </div>
                </div>
                <span className="hidden text-xs text-ink-soft lg:block">{article.categoryName ?? "Unfiled"}</span>
                <span className="flex items-center gap-2">
                  <StatusPill status={article.status} />
                </span>
                <span className="hidden text-right text-xs font-semibold text-ink-soft lg:block">
                  {article.views.toLocaleString()}
                </span>
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      onToggleStatus(article.id);
                      toast.push(
                        article.status === "published" ? "Story moved back to drafts." : "Story is live on the front page.",
                      );
                    }}
                    title={article.status === "published" ? "Unpublish" : "Publish"}
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-lg border transition",
                      article.status === "published"
                        ? "border-gold/30 bg-gold-soft text-gold hover:border-gold"
                        : "border-emerald/30 bg-emerald-soft text-emerald hover:border-emerald",
                    )}
                  >
                    <Icon name={article.status === "published" ? "eye" : "check"} className="h-3.5 w-3.5" />
                  </button>
                  <Link
                    href={`/dashboard/articles/${article.id}/edit`}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-ink hover:text-ink"
                    aria-label="Edit story"
                  >
                    <Icon name="pencil" className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(article)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-accent hover:bg-accent-soft hover:text-accent"
                    aria-label="Delete story"
                  >
                    <Icon name="trash" className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          icon="article"
          title={query ? "No matching stories" : tab === "all" ? "The story desk is empty" : `No ${tab} stories`}
          description={
            query
              ? "Try a different headline, reporter or section name."
              : "Start with a headline and a summary — you can keep it in drafts until it is ready."
          }
          action={query ? undefined : { label: "File a new story", href: "/dashboard/articles/new" }}
        />
      )}

      {deleteTarget ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-5 shadow-lift animate-fade-up">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent">
              <Icon name="trash" className="h-5 w-5" />
            </span>
            <h3 className="font-display mt-3 text-xl text-ink">Delete this story?</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              “{deleteTarget.title}” will be removed from the archive along with its reader comments.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deleteTarget.id);
                  toast.push(`“${deleteTarget.title.slice(0, 36)}…” deleted.`);
                  setDeleteTarget(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
              >
                <Icon name="trash" className="h-3.5 w-3.5" /> Delete story
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const PRESET_IMAGES = [
  { label: "Colombo", url: "https://images.pexels.com/photos/36701050/pexels-photo-36701050.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Tea country", url: "https://images.pexels.com/photos/36847090/pexels-photo-36847090.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Tech", url: "https://images.pexels.com/photos/5480781/pexels-photo-5480781.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Cricket", url: "https://images.pexels.com/photos/31131696/pexels-photo-31131696.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Culture", url: "https://images.pexels.com/photos/36638332/pexels-photo-36638332.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Climate", url: "https://images.pexels.com/photos/19850002/pexels-photo-19850002.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
];

export function DashboardArticleEditor({
  mode,
  categories,
  initial,
  authorName,
  onSave,
}: {
  mode: "create" | "edit";
  categories: Category[];
  initial?: Article;
  authorName: string;
  onSave: (payload: {
    id?: number;
    title: string;
    excerpt: string;
    content: string;
    categoryId: number | null;
    imageUrl: string;
    status: "published" | "draft";
    featured: boolean;
    tags: string[];
  }) => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [categoryId, setCategoryId] = useState<number | null>(initial?.categoryId ?? categories[0]?.id ?? null);
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? PRESET_IMAGES[0].url);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  const category = categories.find((item) => item.id === categoryId);
  const wordCount = useMemo(() => content.trim().split(/\s+/).filter(Boolean).length, [content]);
  const minutes = readingTime(content || "one");
  const slugPreview = slugify(title).slice(0, 70);

  function save(intent: "draft" | "published") {
    setError(null);
    if (title.trim().length < 6) return setError("The headline needs at least 6 characters.");
    if (excerpt.trim().length < 10) return setError("Add a summary of at least 10 characters.");
    if (content.trim().length < 40) return setError("The story body needs at least 40 characters.");

    onSave({
      id: initial?.id,
      title: title.trim(),
      excerpt: excerpt.trim(),
      content: content.trim(),
      categoryId,
      imageUrl: imageUrl.trim() || PRESET_IMAGES[0].url,
      status: intent,
      featured,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 8),
    });
    toast.push(intent === "published" ? "Story published to the front page." : "Draft saved.");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link
            href="/dashboard/articles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink"
          >
            <Icon name="arrowRight" className="h-3.5 w-3.5 rotate-180" /> Back to story desk
          </Link>
          <SectionLabel className="mt-3">{mode === "create" ? "New filing" : "Editing"}</SectionLabel>
          <h2 className="font-display mt-1.5 text-3xl text-ink">
            {mode === "create" ? "File a story" : initial?.title ?? "Edit story"}
          </h2>
        </div>
        {initial ? (
          <div className="flex items-center gap-2">
            <StatusPill status={initial.status} />
            <Link
              href={`/article/${initial.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink"
            >
              <Icon name="eye" className="h-3.5 w-3.5" /> Preview
            </Link>
          </div>
        ) : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-4">
          {error ? (
            <div className="flex items-start gap-2 rounded-xl border border-accent/25 bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent">
              <Icon name="close" className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
            </div>
          ) : null}

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Headline</span>
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Write a headline that earns the click"
                className="font-display mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-3 text-xl text-ink outline-none transition focus:border-ink"
              />
            </label>
            <p className="mt-1.5 text-[11px] text-ink-muted">
              Slug preview: <span className="font-mono text-ink-soft">/article/{slugPreview || "your-story"}</span>
            </p>

            <label className="mt-4 block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                Standfirst / summary
              </span>
              <textarea
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                rows={2}
                placeholder="One or two sentences that tell readers why this matters."
                className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-ink"
              />
            </label>

            <label className="mt-4 block">
              <span className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Story body</span>
                <span className="text-[11px] text-ink-muted">
                  {wordCount} words · {minutes} min read
                </span>
              </span>
              <textarea
                value={content}
                onChange={(event) => setContent(event.target.value)}
                rows={14}
                placeholder={"Open with the news.\n\n## Add subheads with two hashes\n\n> Pull quotes start with a greater-than sign."}
                className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-3 font-mono text-[13px] leading-relaxed outline-none transition focus:border-ink"
              />
            </label>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Lead image</p>
            <input
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://…"
              className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-xs outline-none transition focus:border-ink"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              {PRESET_IMAGES.map((preset) => (
                <button
                  key={preset.url}
                  type="button"
                  onClick={() => setImageUrl(preset.url)}
                  className={cn(
                    "h-12 w-16 overflow-hidden rounded-lg border-2 transition",
                    imageUrl === preset.url ? "border-accent" : "border-transparent opacity-70 hover:opacity-100",
                  )}
                  title={preset.label}
                >
                  <img src={preset.url} alt={preset.label} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Publication</p>
            <label className="mt-3 block">
              <span className="text-xs font-medium text-ink-soft">Section</span>
              <select
                value={categoryId ?? ""}
                onChange={(event) => setCategoryId(event.target.value ? Number(event.target.value) : null)}
                className="mt-1 w-full rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
              >
                <option value="">Unfiled</option>
                {categories.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="mt-3 block">
              <span className="text-xs font-medium text-ink-soft">Tags</span>
              <input
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder="Colombo, Trade, Policy"
                className="mt-1 w-full rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
              />
            </label>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5">
              <input
                type="checkbox"
                checked={featured}
                onChange={(event) => setFeatured(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#d9482a]"
              />
              <span>
                <span className="block text-xs font-semibold text-ink">Feature on the front page</span>
                <span className="block text-[10px] text-ink-muted">Pins this story to the lead slot.</span>
              </span>
            </label>

            <div className="mt-4 space-y-2">
              <button
                type="button"
                onClick={() => save("published")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-accent"
              >
                <Icon name="check" className="h-4 w-4" />
                {mode === "create"
                  ? "Publish story"
                  : initial?.status === "published"
                    ? "Update live story"
                    : "Publish now"}
              </button>
              <button
                type="button"
                onClick={() => save("draft")}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
              >
                <Icon name="pencil" className="h-4 w-4" />
                {initial?.status === "published" ? "Unpublish to draft" : "Save as draft"}
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Live preview</p>
              <Icon name="eye" className="h-3.5 w-3.5 text-ink-muted" />
            </div>
            <div className="p-4">
              <div className="overflow-hidden rounded-lg bg-paper-2">
                {imageUrl ? (
                  <img src={imageUrl} alt="" className="aspect-[16/10] w-full object-cover" />
                ) : (
                  <div className="grid aspect-[16/10] place-items-center text-[11px] text-ink-muted">No image</div>
                )}
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span
                  className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]"
                  style={{
                    backgroundColor: `${category?.accent ?? "#d9482a"}18`,
                    color: category?.accent ?? "#d9482a",
                  }}
                >
                  {category?.name ?? "Unfiled"}
                </span>
                <span className="text-[10px] text-ink-muted">{minutes} min read</span>
              </div>
              <h3 className="font-display mt-2 line-clamp-3 text-base leading-snug text-ink">
                {title || "Your headline appears here"}
              </h3>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
                {excerpt || "The standfirst shows up in cards across the site."}
              </p>
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
                {initial?.authorName ?? authorName}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

const SWATCHES = ["#B23A48", "#1F7A5C", "#2F5FA8", "#C9761B", "#7A4BA8", "#217A82", "#D9482A", "#11161F"];

export function DashboardCategories({
  categories,
  articles,
  onSaveCategory,
  onDeleteCategory,
}: {
  categories: Category[];
  articles: EnrichedArticle[];
  onSaveCategory: (payload: { id?: number; name: string; description: string; accent: string }) => void;
  onDeleteCategory: (id: number) => void;
}) {
  const [editor, setEditor] = useState<{ mode: "create" | "edit"; category?: Category } | null>(null);
  const [form, setForm] = useState({ name: "", description: "", accent: SWATCHES[0] });
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const toast = useToast();

  function openCreate() {
    setForm({ name: "", description: "", accent: SWATCHES[0] });
    setError(null);
    setEditor({ mode: "create" });
  }

  function openEdit(category: Category) {
    setForm({ name: category.name, description: category.description, accent: category.accent });
    setError(null);
    setEditor({ mode: "edit", category });
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (form.name.trim().length < 3) {
      setError("Section names need at least 3 characters.");
      return;
    }
    onSaveCategory({
      id: editor?.category?.id,
      name: form.name.trim(),
      description: form.description.trim(),
      accent: form.accent,
    });
    toast.push(editor?.mode === "edit" ? "Section updated." : "New section created.");
    setEditor(null);
  }

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Structure</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Sections</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Create the desks that organise coverage. Every section gets its own front page and accent colour.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {categories.length} {categories.length === 1 ? "section" : "sections"} · structure the front page
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> New section
        </button>
      </div>

      {categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => {
            const catArticles = articles.filter((a) => a.categoryId === category.id);
            const live = catArticles.filter((a) => a.status === "published").length;
            const views = catArticles.reduce((s, a) => s + a.views, 0);
            return (
              <div
                key={category.id}
                className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
              >
                <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: category.accent }} />
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl text-xs font-bold text-white"
                      style={{ backgroundColor: category.accent }}
                    >
                      {category.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <h3 className="font-display text-lg leading-tight text-ink">{category.name}</h3>
                      <p className="font-mono text-[10px] text-ink-muted">/{category.slug}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100 sm:focus-within:opacity-100">
                    <button
                      type="button"
                      onClick={() => openEdit(category)}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-ink hover:text-ink"
                      aria-label={`Edit ${category.name}`}
                    >
                      <Icon name="pencil" className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(category)}
                      className="grid h-7 w-7 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-accent hover:text-accent"
                      aria-label={`Delete ${category.name}`}
                    >
                      <Icon name="trash" className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-ink-soft">
                  {category.description || "No description yet."}
                </p>
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                  <div>
                    <p className="font-display text-base text-ink">{catArticles.length}</p>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Stories</p>
                  </div>
                  <div>
                    <p className="font-display text-base text-ink">{live}</p>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Live</p>
                  </div>
                  <div>
                    <p className="font-display text-base text-ink">{formatNumber(views)}</p>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Reads</p>
                  </div>
                </div>
                <Link
                  href={`/category/${category.slug}`}
                  className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-paper-2 py-2 text-[11px] font-semibold text-ink-soft transition hover:bg-ink hover:text-paper"
                >
                  View section <Icon name="arrowUpRight" className="h-3 w-3" />
                </Link>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon="folder"
          title="No sections yet"
          description="Sections organise the front page. Create your first one."
        />
      )}

      {editor ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-lift animate-fade-up">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-ink">
                {editor.mode === "create" ? "Create a section" : `Edit ${editor.category?.name}`}
              </h3>
              <button type="button" onClick={() => setEditor(null)} aria-label="Close" className="text-ink-muted hover:text-ink">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>
            <label className="mt-4 block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Environment"
                className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
              />
            </label>
            <label className="mt-3 block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Description</span>
              <textarea
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                rows={2}
                placeholder="What readers will find in this section."
                className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
              />
            </label>
            <div className="mt-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Accent</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, accent: swatch }))}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition",
                      form.accent === swatch ? "scale-110 border-ink" : "border-transparent",
                    )}
                    style={{ backgroundColor: swatch }}
                    aria-label={`Use ${swatch}`}
                  />
                ))}
                <input
                  type="color"
                  value={form.accent}
                  onChange={(event) => setForm((current) => ({ ...current, accent: event.target.value }))}
                  className="h-7 w-9 cursor-pointer rounded border border-line-strong bg-paper"
                  aria-label="Custom colour"
                />
              </div>
            </div>
            {error ? <p className="mt-3 text-xs font-medium text-accent">{error}</p> : null}
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink-soft hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
              >
                <Icon name="check" className="h-3.5 w-3.5" />
                {editor.mode === "create" ? "Create section" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-5 shadow-lift animate-fade-up">
            <h3 className="font-display text-xl text-ink">Delete “{deleteTarget.name}”?</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              Stories in this section will be kept and moved to “Unfiled”.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink-soft hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteCategory(deleteTarget.id);
                  toast.push(`“${deleteTarget.name}” removed.`);
                  setDeleteTarget(null);
                }}
                className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
              >
                Delete section
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

const COMMENT_TABS = ["pending", "approved", "spam", "all"] as const;

export function DashboardComments({
  comments,
  articles,
  onModerate,
  onDelete,
}: {
  comments: Comment[];
  articles: EnrichedArticle[];
  onModerate: (id: number, status: "approved" | "spam") => void;
  onDelete: (id: number) => void;
}) {
  const [tab, setTab] = useState<(typeof COMMENT_TABS)[number]>("pending");
  const toast = useToast();
  const articleMap = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);

  const counts = useMemo(
    () => ({
      pending: comments.filter((c) => c.status === "pending").length,
      approved: comments.filter((c) => c.status === "approved").length,
      spam: comments.filter((c) => c.status === "spam").length,
      all: comments.length,
    }),
    [comments],
  );

  const filtered = comments.filter((c) => tab === "all" || c.status === tab);

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Community</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Comments desk</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Reader comments arrive unapproved. Approve the good ones, flag spam, delete the rest.
        </p>
      </div>

      <div className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
        {COMMENT_TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition",
              tab === item ? "bg-ink text-paper" : "text-ink-soft hover:bg-paper-2 hover:text-ink",
            )}
          >
            {item}
            <span className={cn("ml-1.5 text-[10px]", tab === item ? "text-paper/60" : "text-ink-muted")}>
              {counts[item]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length ? (
        <div className="space-y-3">
          {filtered.map((comment) => {
            const target = articleMap.get(comment.articleId);
            return (
              <article
                key={comment.id}
                className={cn(
                  "rounded-2xl border bg-surface p-4 shadow-card transition",
                  comment.status === "spam" ? "border-accent/25 opacity-80" : "border-line",
                )}
              >
                <div className="flex flex-wrap items-center gap-2.5">
                  <Avatar name={comment.authorName} className="h-8 w-8 text-[10px]" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">{comment.authorName}</p>
                    <p className="text-[11px] text-ink-muted">{relativeTime(comment.createdAt)}</p>
                  </div>
                  <StatusPill status={comment.status} className="ml-auto" />
                </div>

                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{comment.body}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  {target ? (
                    <Link
                      href={`/article/${target.slug}`}
                      className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-ink-soft transition hover:text-accent"
                    >
                      <Icon name="article" className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{target.title}</span>
                    </Link>
                  ) : null}
                  <div className="ml-auto flex items-center gap-1.5">
                    {comment.status !== "approved" ? (
                      <button
                        type="button"
                        onClick={() => {
                          onModerate(comment.id, "approved");
                          toast.push("Comment approved and visible to readers.");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald/90"
                      >
                        <Icon name="check" className="h-3 w-3" /> Approve
                      </button>
                    ) : null}
                    {comment.status !== "spam" ? (
                      <button
                        type="button"
                        onClick={() => {
                          onModerate(comment.id, "spam");
                          toast.push("Comment marked as spam.");
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-accent hover:text-accent"
                      >
                        <Icon name="shield" className="h-3 w-3" /> Spam
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(comment.id);
                        toast.push("Comment deleted.");
                      }}
                      className="grid h-7 w-7 place-items-center rounded-full border border-line text-ink-muted transition hover:border-accent hover:bg-accent-soft hover:text-accent"
                      aria-label="Delete comment"
                    >
                      <Icon name="trash" className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon="comment"
          title={tab === "pending" ? "The moderation queue is clear" : `No ${tab} comments`}
          description={
            tab === "pending"
              ? "Every reader comment has been reviewed. New submissions land here automatically."
              : "When readers comment on your stories they will appear in this tab."
          }
          action={{ label: "Read the front page", href: "/" }}
        />
      )}
    </div>
  );
}

export function DashboardBookmarks({
  stories,
  onRemove,
}: {
  stories: EnrichedArticle[];
  onRemove: (articleId: number) => void;
}) {
  const toast = useToast();

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>For later</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Reading list</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {stories.length} saved {stories.length === 1 ? "story" : "stories"} — persisted locally in your browser.
        </p>
      </div>

      {stories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stories.map((story) => (
            <article
              key={story.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <Link href={`/article/${story.slug}`} className="relative block overflow-hidden">
                <div className="aspect-[16/10] bg-paper-2">
                  <img
                    src={story.imageUrl}
                    alt=""
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <span
                  className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em]"
                  style={{ color: story.categoryAccent ?? "#D9482A" }}
                >
                  {story.categoryName ?? "News"}
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link href={`/article/${story.slug}`}>
                  <h3 className="font-display line-clamp-3 text-base leading-snug text-ink transition group-hover:text-accent">
                    {story.title}
                  </h3>
                </Link>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">{story.excerpt}</p>
                <div className="mt-auto flex items-center justify-between gap-2 pt-3 text-[11px] text-ink-muted">
                  <span className="truncate font-semibold text-ink-soft">{story.authorName}</span>
                  <span className="flex items-center gap-1">
                    <Icon name="clock" className="h-3 w-3" /> {story.readMinutes} min
                  </span>
                </div>
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/article/${story.slug}`}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-ink py-2 text-[11px] font-semibold text-paper transition hover:bg-accent"
                  >
                    <Icon name="eye" className="h-3 w-3" /> Read story
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      onRemove(story.id);
                      toast.push("Removed from your reading list.");
                    }}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-accent hover:bg-accent-soft hover:text-accent"
                    aria-label="Remove bookmark"
                  >
                    <Icon name="bookmark" filled className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="bookmark"
          title="Your reading list is empty"
          description="Tap the bookmark icon on any story to keep it here."
          action={{ label: "Browse the front page", href: "/" }}
        />
      )}
    </div>
  );
}

export function DashboardSettings({
  user,
  publishedCount,
  savedCount,
  installPrompt,
  onTriggerInstall,
  onUpdateProfile,
  onChangePassword,
  onResetDemo,
  onLogout,
}: {
  user: SafeUser;
  publishedCount: number;
  savedCount: number;
  installPrompt: BeforeInstallPromptEvent | null;
  onTriggerInstall: () => void;
  onUpdateProfile: (name: string, jobTitle: string, bio: string) => string | null;
  onChangePassword: (currentPassword: string, newPassword: string) => string | null;
  onResetDemo: () => void;
  onLogout: () => void;
}) {
  const [name, setName] = useState(user.name);
  const [jobTitle, setJobTitle] = useState(user.jobTitle);
  const [bio, setBio] = useState(user.bio);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toast = useToast();

  function submitProfile(event: React.FormEvent) {
    event.preventDefault();
    setProfileErr(null);
    const err = onUpdateProfile(name, jobTitle, bio);
    if (err) {
      setProfileErr(err);
      return;
    }
    toast.push("Profile updated.");
  }

  function submitPassword(event: React.FormEvent) {
    event.preventDefault();
    setPwErr(null);
    if (newPw !== confirmPw) return setPwErr("The new passwords do not match.");
    if (newPw.length < 8) return setPwErr("Use at least 8 characters.");
    setBusy(true);
    const err = onChangePassword(currentPw, newPw);
    setBusy(false);
    if (err) return setPwErr(err);
    setCurrentPw("");
    setNewPw("");
    setConfirmPw("");
    toast.push("Password changed.");
  }

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Account</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Settings</h2>
        <p className="mt-1 text-sm text-ink-soft">Manage your byline, security and how you read KavoraNews.</p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={user.name} className="h-14 w-14 text-base" />
          <div className="min-w-0">
            <p className="font-display text-xl text-ink">{user.name}</p>
            <p className="text-xs text-ink-soft">
              {user.jobTitle} · <span className="capitalize">{user.role}</span>
            </p>
            <p className="text-[11px] text-ink-muted">
              {user.email} · joined {formatDate(user.createdAt)}
            </p>
          </div>
          <div className="ml-auto flex gap-4 text-center">
            <div>
              <p className="font-display text-xl text-ink">{formatNumber(publishedCount)}</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Live stories</p>
            </div>
            <div>
              <p className="font-display text-xl text-ink">{formatNumber(savedCount)}</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Saved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={submitProfile} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <h3 className="font-display text-xl text-ink">Your byline</h3>
          <p className="mt-0.5 text-xs text-ink-muted">This is how you appear on stories you publish.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Full name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Role / title</span>
              <input
                value={jobTitle}
                onChange={(event) => setJobTitle(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
              />
            </label>
          </div>
          <label className="mt-3 block">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Short bio</span>
            <textarea
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              rows={3}
              className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-ink"
            />
          </label>
          {profileErr ? <p className="mt-3 text-xs font-medium text-accent">{profileErr}</p> : null}
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
            >
              <Icon name="check" className="h-3.5 w-3.5" /> Save profile
            </button>
          </div>
        </form>

        <div className="space-y-5">
          <form onSubmit={submitPassword} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <h3 className="font-display text-xl text-ink">Password</h3>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">
                  Current password
                </span>
                <input
                  type="password"
                  value={currentPw}
                  onChange={(event) => setCurrentPw(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
                />
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">New password</span>
                  <input
                    type="password"
                    value={newPw}
                    onChange={(event) => setNewPw(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Confirm</span>
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(event) => setConfirmPw(event.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
                  />
                </label>
              </div>
            </div>
            {pwErr ? <p className="mt-3 text-xs font-medium text-accent">{pwErr}</p> : null}
            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink"
              >
                {busy ? <Spinner /> : <Icon name="lock" className="h-3.5 w-3.5" />} Update password
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <h3 className="font-display text-xl text-ink">Get the app</h3>
            <p className="mt-0.5 text-xs text-ink-muted">KavoraNews installs on Android and Windows.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {installPrompt ? (
                <button
                  type="button"
                  onClick={onTriggerInstall}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
                >
                  <Icon name="download" className="h-3.5 w-3.5" /> Install app
                </button>
              ) : null}
              <Link href="/install" className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline">
                Open installation guide <Icon name="arrowUpRight" className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/25 bg-accent-soft/50 p-5">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  toast.push("Signed out of the newsroom.");
                }}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
              >
                <Icon name="logout" className="h-3.5 w-3.5" /> Sign out
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  toast.push("Demo newsroom restored to factory seed.");
                }}
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
              >
                <Icon name="refresh" className="h-3.5 w-3.5" /> Reset demo data
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
