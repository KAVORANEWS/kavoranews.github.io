"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { Avatar } from "@/components/ui";
import { cn } from "@/lib/format";

type NavCategory = { name: string; slug: string };

export function SiteHeader({
  user,
  categories,
}: {
  user: { name: string } | null;
  categories: NavCategory[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    setSearchOpen(false);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden border-b border-white/10 bg-ink text-paper/70 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-1.5 text-[11px] tracking-wide">
          <p className="flex items-center gap-2" suppressHydrationWarning>
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Newsroom live ·{" "}
            {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <div className="flex items-center gap-5">
            <span className="hidden items-center gap-1.5 md:flex">
              <Icon name="globe" className="h-3.5 w-3.5" /> Colombo 31°C
            </span>
            <Link href="/dashboard" className="transition hover:text-white">
              Newsroom dashboard
            </Link>
            <Link href="/signup" className="transition hover:text-white">
              Join the desk
            </Link>
          </div>
        </div>
      </div>

      <div className="border-b border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
          <Link href="/" className="group flex items-center gap-2.5" onClick={() => setOpen(false)}>
            <span className="font-display grid h-9 w-9 place-items-center rounded-lg bg-ink text-lg font-semibold text-paper shadow-sm transition group-hover:bg-accent">
              K
            </span>
            <span className="font-display text-[1.45rem] leading-none tracking-tight text-ink">
              Kavora<span className="text-accent">News</span>
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {categories.slice(0, 6).map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className={cn(
                  "rounded-full px-3 py-1.5 text-[13px] font-medium transition",
                  pathname === `/category/${category.slug}`
                    ? "bg-ink text-paper"
                    : "text-ink-soft hover:bg-paper-2 hover:text-ink",
                )}
              >
                {category.name}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-full border border-line-strong text-ink-soft transition hover:border-ink hover:text-ink"
              aria-label="Search KavoraNews"
            >
              <Icon name="search" className="h-4 w-4" />
            </button>

            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((value) => !value)}
                  className="flex items-center gap-2 rounded-full border border-line-strong bg-surface py-1 pl-1 pr-2.5 transition hover:border-ink"
                >
                  <Avatar name={user.name} className="h-7 w-7 text-[10px]" />
                  <span className="hidden max-w-[7rem] truncate text-xs font-semibold sm:block">
                    {user.name.split(" ")[0]}
                  </span>
                  <Icon name="chevronDown" className="h-3.5 w-3.5 text-ink-muted" />
                </button>
                {menuOpen ? (
                  <div
                    className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-lift"
                    onMouseLeave={() => setMenuOpen(false)}
                  >
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Icon name="dashboard" className="h-4 w-4" /> Newsroom dashboard
                    </Link>
                    <Link
                      href="/dashboard/bookmarks"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Icon name="bookmark" className="h-4 w-4" /> Reading list
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Icon name="settings" className="h-4 w-4" /> Settings
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/login"
                  className="rounded-full px-3 py-2 text-xs font-semibold text-ink-soft transition hover:text-ink"
                >
                  Sign in
                </Link>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
                >
                  Newsroom
                  <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-full border border-line-strong text-ink-soft lg:hidden"
              aria-label="Toggle navigation"
              aria-expanded={open}
            >
              <Icon name={open ? "close" : "menu"} className="h-4 w-4" />
            </button>
          </div>
        </div>

        {searchOpen ? (
          <div className="border-t border-line bg-surface">
            <form onSubmit={submitSearch} className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3">
              <Icon name="search" className="h-4 w-4 text-ink-muted" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search stories, people, sections…"
                className="w-full bg-transparent py-1 text-sm outline-none placeholder:text-ink-muted"
              />
              <button
                type="submit"
                className="rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper transition hover:bg-accent"
              >
                Search
              </button>
            </form>
          </div>
        ) : null}

        {open ? (
          <div className="border-t border-line bg-surface lg:hidden">
            <form onSubmit={submitSearch} className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Icon name="search" className="h-4 w-4 text-ink-muted" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search KavoraNews"
                className="w-full bg-transparent text-sm outline-none"
              />
            </form>
            <div className="grid grid-cols-2 gap-1 p-3">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/category/${category.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-lg border border-line px-3 py-2.5 text-sm font-medium text-ink-soft"
                >
                  {category.name}
                  <Icon name="arrowUpRight" className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>
            <div className="flex items-center gap-2 border-t border-line p-3">
              <Link
                href={user ? "/dashboard" : "/login"}
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-ink px-4 py-2.5 text-center text-sm font-semibold text-paper"
              >
                {user ? "Open dashboard" : "Sign in"}
              </Link>
              {!user ? (
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-full border border-line-strong px-4 py-2.5 text-center text-sm font-semibold text-ink"
                >
                  Create account
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </header>
  );
}
