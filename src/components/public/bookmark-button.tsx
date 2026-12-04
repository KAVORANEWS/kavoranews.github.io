"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { useToast } from "@/components/toast";
import { cn } from "@/lib/format";

export function BookmarkButton({
  articleId,
  initialSaved,
  isAuthenticated,
  variant = "icon",
  className,
}: {
  articleId: number;
  initialSaved: boolean;
  isAuthenticated: boolean;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [pending, startTransition] = useTransition();
  const toast = useToast();

  function toggle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      toast.push("Sign in to save stories to your reading list.", "info");
      return;
    }
    const next = !saved;
    setSaved(next);
    startTransition(async () => {
      try {
        const response = await fetch("/api/bookmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ articleId }),
        });
        if (!response.ok) throw new Error("failed");
        const data = (await response.json()) as { saved: boolean };
        setSaved(data.saved);
        toast.push(data.saved ? "Saved to your reading list." : "Removed from your reading list.");
      } catch {
        setSaved(!next);
        toast.push("Could not update your reading list.", "error");
      }
    });
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={saved}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition",
          saved
            ? "border-accent/30 bg-accent-soft text-accent"
            : "border-line-strong bg-surface text-ink-soft hover:border-ink hover:text-ink",
          className,
        )}
      >
        <Icon name="bookmark" filled={saved} className="h-4 w-4" />
        {saved ? "Saved" : "Save story"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={saved ? "Remove bookmark" : "Save story"}
      aria-pressed={saved}
      className={cn(
        "grid h-8 w-8 place-items-center rounded-full border backdrop-blur transition",
        saved
          ? "border-accent/40 bg-accent text-white"
          : "border-white/40 bg-ink/45 text-white hover:border-white hover:bg-ink/70",
        className,
      )}
    >
      <Icon name="bookmark" filled={saved} className="h-3.5 w-3.5" />
    </button>
  );
}

export function SignedOutBookmarkHint() {
  return (
    <p className="text-xs text-ink-muted">
      <Link href="/login" className="font-semibold text-accent hover:underline">
        Sign in
      </Link>{" "}
      to save this story.
    </p>
  );
}
