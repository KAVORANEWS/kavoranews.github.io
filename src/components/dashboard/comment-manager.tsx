"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { Avatar, EmptyState, StatusPill } from "@/components/ui";
import { useToast } from "@/components/toast";
import { cn, relativeTime } from "@/lib/format";

export type ManagedComment = {
  id: number;
  articleTitle: string;
  articleSlug: string;
  authorName: string;
  body: string;
  status: string;
  createdAt: string;
};

const TABS = ["pending", "approved", "spam", "all"] as const;

export function CommentManager({ initialComments }: { initialComments: ManagedComment[] }) {
  const [comments, setComments] = useState(initialComments);
  const [tab, setTab] = useState<(typeof TABS)[number]>("pending");
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();

  const counts = useMemo(
    () => ({
      pending: comments.filter((comment) => comment.status === "pending").length,
      approved: comments.filter((comment) => comment.status === "approved").length,
      spam: comments.filter((comment) => comment.status === "spam").length,
      all: comments.length,
    }),
    [comments],
  );

  const filtered = comments.filter((comment) => tab === "all" || comment.status === tab);

  function moderate(comment: ManagedComment, status: "approved" | "spam" | "pending") {
    setComments((current) =>
      current.map((item) => (item.id === comment.id ? { ...item, status } : item)),
    );
    startTransition(async () => {
      try {
        const response = await fetch(`/api/comments/${comment.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (!response.ok) throw new Error("failed");
        toast.push(status === "approved" ? "Comment approved and visible to readers." : "Comment marked as spam.");
        router.refresh();
      } catch {
        setComments((current) => current.map((item) => (item.id === comment.id ? comment : item)));
        toast.push("Could not moderate that comment.", "error");
      }
    });
  }

  function remove(comment: ManagedComment) {
    setComments((current) => current.filter((item) => item.id !== comment.id));
    startTransition(async () => {
      try {
        const response = await fetch(`/api/comments/${comment.id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("failed");
        toast.push("Comment deleted.");
        router.refresh();
      } catch {
        setComments((current) => [comment, ...current]);
        toast.push("Could not delete that comment.", "error");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1">
        {TABS.map((item) => (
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
          {filtered.map((comment) => (
            <article
              key={comment.id}
              className={cn(
                "rounded-2xl border bg-surface p-4 shadow-card transition",
                comment.status === "spam" ? "border-accent/25 opacity-80" : "border-line",
                pending && "opacity-95",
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
                <Link
                  href={`/article/${comment.articleSlug}`}
                  className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-ink-soft transition hover:text-accent"
                >
                  <Icon name="article" className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{comment.articleTitle}</span>
                </Link>
                <div className="ml-auto flex items-center gap-1.5">
                  {comment.status !== "approved" ? (
                    <button
                      type="button"
                      onClick={() => moderate(comment, "approved")}
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-emerald/90"
                    >
                      <Icon name="check" className="h-3 w-3" /> Approve
                    </button>
                  ) : null}
                  {comment.status !== "spam" ? (
                    <button
                      type="button"
                      onClick={() => moderate(comment, "spam")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line-strong px-3 py-1.5 text-[11px] font-semibold text-ink-soft transition hover:border-accent hover:text-accent"
                    >
                      <Icon name="shield" className="h-3 w-3" /> Spam
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => remove(comment)}
                    className="grid h-7 w-7 place-items-center rounded-full border border-line text-ink-muted transition hover:border-accent hover:bg-accent-soft hover:text-accent"
                    aria-label="Delete comment"
                  >
                    <Icon name="trash" className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}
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
