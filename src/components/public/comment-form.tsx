"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/toast";

export function CommentForm({ articleId }: { articleId: number }) {
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (body.trim().length < 4) {
      setError("Please write a little more before posting.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, authorName: name, body }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not post your comment.");
      setDone(true);
      setBody("");
      toast.push("Comment submitted for moderation. Thank you!");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not post your comment.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="flex items-start gap-3 rounded-xl border border-emerald/25 bg-emerald-soft/60 p-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald text-white">
          <Icon name="check" className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">Thank you — your comment is in the queue.</p>
          <p className="mt-0.5 text-xs text-ink-soft">Our moderators review reader comments before they appear on the story.</p>
          <button
            type="button"
            onClick={() => setDone(false)}
            className="mt-2 text-xs font-semibold text-accent hover:underline"
          >
            Write another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border border-line bg-surface p-4 shadow-card">
      <p className="text-sm font-semibold text-ink">Join the conversation</p>
      <p className="mt-0.5 text-xs text-ink-muted">Comments are moderated by the KavoraNews desk.</p>
      <div className="mt-3 grid gap-2.5">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Your name (optional)"
          className="w-full rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none transition focus:border-ink"
        />
        <textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          rows={3}
          placeholder="Share your perspective…"
          className="w-full resize-y rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none transition focus:border-ink"
        />
      </div>
      {error ? <p className="mt-2 text-xs font-medium text-accent">{error}</p> : null}
      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[11px] text-ink-muted">Be civil. Stay on the story.</span>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent disabled:opacity-60"
        >
          {loading ? <Spinner /> : <Icon name="comment" className="h-3.5 w-3.5" />}
          {loading ? "Posting…" : "Post comment"}
        </button>
      </div>
    </form>
  );
}
