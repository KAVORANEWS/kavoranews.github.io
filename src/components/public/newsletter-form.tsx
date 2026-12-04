"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/ui";

export function NewsletterForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      return;
    }
    setState("loading");
    setTimeout(() => setState("done"), 650);
  }

  if (state === "done") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald/25 bg-emerald-soft/70 px-4 py-3">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-emerald text-white">
          <Icon name="check" className="h-4 w-4" />
        </span>
        <p className="text-xs font-semibold text-ink">You&apos;re on the list — The Kavora Brief lands at 6.30am.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={compact ? "space-y-2" : "space-y-2.5"}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setState("idle");
          }}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-line-strong bg-paper px-3 py-2.5 text-sm outline-none transition focus:border-ink"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent disabled:opacity-70"
        >
          {state === "loading" ? <Spinner /> : <Icon name="mail" className="h-3.5 w-3.5" />}
          Subscribe
        </button>
      </div>
      {state === "error" ? (
        <p className="text-xs font-medium text-accent">That email address does not look right.</p>
      ) : (
        <p className="text-[11px] text-ink-muted">Free. No spam. Unsubscribe in one click.</p>
      )}
    </form>
  );
}
