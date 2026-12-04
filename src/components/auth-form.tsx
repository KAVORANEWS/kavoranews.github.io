"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/toast";

const DEMO = { email: "editor@kavoranews.com", password: "kavora1234" };

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const isLogin = mode === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch(isLogin ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLogin ? { email, password } : { name, email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Something went wrong.");
      toast.push(isLogin ? "Welcome back to the newsroom." : "Account created — welcome aboard.");
      router.push(next || "/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
      setLoading(false);
    }
  }

  function useDemo() {
    setEmail(DEMO.email);
    setPassword(DEMO.password);
    setError(null);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      {!isLogin ? (
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Full name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="Amara Silva"
            className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
          />
        </label>
      ) : null}

      <label className="block">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Email address</span>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          autoComplete="email"
          placeholder="you@kavoranews.com"
          className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
        />
      </label>

      <label className="block">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Password</span>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
          autoComplete={isLogin ? "current-password" : "new-password"}
          placeholder={isLogin ? "Your password" : "At least 8 characters"}
          className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
        />
      </label>

      {error ? (
        <div className="flex items-start gap-2 rounded-xl border border-accent/25 bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent">
          <Icon name="close" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3 text-sm font-semibold text-paper transition hover:bg-accent disabled:opacity-70"
      >
        {loading ? <Spinner /> : <Icon name={isLogin ? "arrowRight" : "plus"} className="h-4 w-4" />}
        {loading ? (isLogin ? "Signing in…" : "Creating account…") : isLogin ? "Sign in to the newsroom" : "Create my account"}
      </button>

      {isLogin ? (
        <button
          type="button"
          onClick={useDemo}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong px-4 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
        >
          <Icon name="sparkles" className="h-3.5 w-3.5" /> Use the demo editor account
        </button>
      ) : null}

      <p className="text-center text-xs text-ink-muted">
        {isLogin ? "New to the desk?" : "Already have an account?"}{" "}
        <Link href={isLogin ? "/signup" : "/login"} className="font-semibold text-accent hover:underline">
          {isLogin ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </form>
  );
}
