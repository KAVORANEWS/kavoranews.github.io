import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { Avatar, EmptyState, SectionLabel, StatCard, StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import {
  dashboardStats,
  listArticles,
  listBookmarks,
  listCategories,
  listComments,
  publishingActivity,
  teamMembers,
} from "@/lib/queries";
import { formatDate, formatNumber, relativeTime } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function DashboardOverview() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const [stats, recent, pending, categories, activity, bookmarks, team] = await Promise.all([
    dashboardStats(user.id),
    listArticles({ limit: 6 }),
    listComments("pending"),
    listCategories(),
    publishingActivity(7),
    listBookmarks(user.id),
    teamMembers(),
  ]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const maxActivity = Math.max(...activity.map((day) => day.count), 1);
  const topCategories = [...categories].sort((a, b) => b.views - a.views).slice(0, 5);
  const maxViews = Math.max(...topCategories.map((category) => category.views), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Newsroom overview</SectionLabel>
          <h2 className="font-display mt-1.5 text-3xl text-ink sm:text-4xl">
            {greeting}, {user.name.split(" ")[0]}.
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            {stats.articlesThisWeek} {stats.articlesThisWeek === 1 ? "story" : "stories"} moved this week ·{" "}
            {stats.pendingComments} awaiting moderation.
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
          value={formatNumber(stats.published)}
          hint={`${stats.articlesThisWeek} added in the last 7 days`}
          icon="article"
          tone="emerald"
        />
        <StatCard
          label="Total reads"
          value={formatNumber(stats.totalViews)}
          hint={`Avg. ${stats.avgReadMinutes} min read time`}
          icon="eye"
          tone="accent"
        />
        <StatCard label="Drafts in progress" value={formatNumber(stats.drafts)} hint={`${stats.archived} archived`} icon="pencil" tone="gold" />
        <StatCard
          label="Comments pending"
          value={formatNumber(stats.pendingComments)}
          hint={`${stats.approvedComments} approved to date`}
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
              {stats.articlesThisWeek} this week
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
              {pending.slice(0, 3).map((comment) => (
                <Link key={comment.id} href="/dashboard/comments" className="block py-3 transition hover:opacity-80">
                  <p className="flex items-center gap-2 text-[11px] font-semibold text-ink-soft">
                    <Avatar name={comment.authorName} className="h-5 w-5 text-[8px]" />
                    {comment.authorName}
                    <span className="ml-auto font-normal text-ink-muted">{relativeTime(comment.createdAt)}</span>
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">{comment.body}</p>
                  <p className="mt-1 line-clamp-1 text-[10px] text-ink-muted">on {comment.articleTitle}</p>
                </Link>
              ))}
              <Link
                href="/dashboard/comments"
                className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-paper-2 py-2 text-xs font-semibold text-ink transition hover:bg-ink hover:text-paper"
              >
                Review all {stats.pendingComments} <Icon name="arrowRight" className="h-3.5 w-3.5" />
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
          {recent.length ? (
            <div className="divide-y divide-line">
              {recent.slice(0, 5).map((article) => (
                <div key={article.id} className="flex items-center gap-3 px-4 py-3 transition hover:bg-paper/60">
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-paper-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={article.imageUrl} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/dashboard/articles/${article.id}/edit`} className="line-clamp-1 text-sm font-semibold text-ink transition hover:text-accent">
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
                description="The desk is empty. File your first story to see it appear here."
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
            {topCategories.map((category) => (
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
            {bookmarks.length ? (
              <div className="mt-2 space-y-2">
                {bookmarks.slice(0, 2).map((item) => (
                  <Link key={item.id} href={`/article/${item.slug}`} className="block text-xs font-medium leading-snug text-ink-soft transition hover:text-accent">
                    {item.title}
                  </Link>
                ))}
                <Link href="/dashboard/bookmarks" className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline">
                  {stats.savedCount} saved <Icon name="arrowRight" className="h-3 w-3" />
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
          <Link href="/dashboard/settings" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft hover:text-accent">
            <Icon name="settings" className="h-3.5 w-3.5" /> Account settings
          </Link>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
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
