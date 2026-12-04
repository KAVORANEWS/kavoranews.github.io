"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { EmptyState } from "@/components/ui";
import { useToast } from "@/components/toast";
import { cn } from "@/lib/format";

export type SavedStory = {
  id: number;
  bookmarkId: number;
  title: string;
  slug: string;
  excerpt: string;
  imageUrl: string;
  categoryName: string | null;
  categoryAccent: string | null;
  authorName: string;
  readMinutes: number;
  publishedAt: string | null;
};

export function BookmarkList({ initialItems }: { initialItems: SavedStory[] }) {
  const [items, setItems] = useState(initialItems);
  const [, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function remove(story: SavedStory) {
    setItems((current) => current.filter((item) => item.id !== story.id));
    startTransition(async () => {
      try {
        const response = await fetch(`/api/bookmarks?articleId=${story.id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("failed");
        toast.push("Removed from your reading list.");
        router.refresh();
      } catch {
        setItems((current) => [story, ...current]);
        toast.push("Could not update your reading list.", "error");
      }
    });
  }

  if (!items.length) {
    return (
      <EmptyState
        icon="bookmark"
        title="Your reading list is empty"
        description="Tap the bookmark icon on any story to keep it here. Saved stories sync across Android, Windows and the web."
        action={{ label: "Browse the front page", href: "/" }}
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((story) => (
        <article
          key={story.id}
          className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <Link href={`/article/${story.slug}`} className="relative block overflow-hidden">
            <div className="aspect-[16/10] bg-paper-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={story.imageUrl} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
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
              <span className="flex items-center gap-1"><Icon name="clock" className="h-3 w-3" /> {story.readMinutes} min</span>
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
                onClick={() => remove(story)}
                className={cn(
                  "grid h-8 w-8 place-items-center rounded-lg border border-line text-ink-muted transition",
                  "hover:border-accent hover:bg-accent-soft hover:text-accent",
                )}
                aria-label="Remove bookmark"
              >
                <Icon name="bookmark" filled className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
