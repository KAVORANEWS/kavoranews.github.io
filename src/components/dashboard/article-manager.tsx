"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { EmptyState, Spinner, StatusPill } from "@/components/ui";
import { useToast } from "@/components/toast";
import { cn, relativeTime } from "@/lib/format";

export type ManagedArticle = {
  id: number;
  title: string;
  slug: string;
  status: string;
  categoryName: string | null;
  authorName: string;
  imageUrl: string;
  views: number;
  featured: boolean;
  updatedAt: string;
};

const TABS = ["all", "published", "draft", "archived"] as const;

export function ArticleManager({ initialArticles }: { initialArticles: ManagedArticle[] }) {
  const [articles, setArticles] = useState(initialArticles);
  const [tab, setTab] = useState<(typeof TABS)[number]>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ManagedArticle | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();

  const counts = useMemo(
    () => ({
      all: articles.length,
      published: articles.filter((article) => article.status === "published").length,
      draft: articles.filter((article) => article.status === "draft").length,
      archived: articles.filter((article) => article.status === "archived").length,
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

  function toggleStatus(article: ManagedArticle) {
    const nextStatus = article.status === "published" ? "draft" : "published";
    setBusyId(article.id);
    setArticles((current) =>
      current.map((item) => (item.id === article.id ? { ...item, status: nextStatus, updatedAt: new Date().toISOString() } : item)),
    );
    startTransition(async () => {
      try {
        const response = await fetch(`/api/articles/${article.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: nextStatus }),
        });
        if (!response.ok) throw new Error("failed");
        toast.push(nextStatus === "published" ? "Story is live on the front page." : "Story moved back to drafts.");
        router.refresh();
      } catch {
        setArticles((current) => current.map((item) => (item.id === article.id ? article : item)));
        toast.push("Could not update the story.", "error");
      } finally {
        setBusyId(null);
      }
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setArticles((current) => current.filter((item) => item.id !== target.id));
    startTransition(async () => {
      try {
        const response = await fetch(`/api/articles/${target.id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("failed");
        toast.push(`“${target.title.slice(0, 40)}…” deleted.`);
        router.refresh();
      } catch {
        setArticles((current) => [target, ...current]);
        toast.push("Could not delete that story.", "error");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
          {TABS.map((item) => (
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
                className={cn(
                  "grid gap-3 px-4 py-3 transition hover:bg-paper/60 lg:grid-cols-[minmax(0,1fr)_10rem_7rem_6rem_9rem] lg:items-center",
                  busyId === article.id && "opacity-60",
                )}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md bg-paper-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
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
                    onClick={() => toggleStatus(article)}
                    disabled={pending && busyId === article.id}
                    title={article.status === "published" ? "Unpublish" : "Publish"}
                    className={cn(
                      "grid h-8 w-8 place-items-center rounded-lg border transition",
                      article.status === "published"
                        ? "border-gold/30 bg-gold-soft text-gold hover:border-gold"
                        : "border-emerald/30 bg-emerald-soft text-emerald hover:border-emerald",
                    )}
                  >
                    {busyId === article.id ? <Spinner className="h-3 w-3" /> : <Icon name={article.status === "published" ? "eye" : "check"} className="h-3.5 w-3.5" />}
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
              “{deleteTarget.title}” will be removed from the archive along with its reader comments. This cannot be
              undone.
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
                onClick={confirmDelete}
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
