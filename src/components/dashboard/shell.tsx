"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { Avatar } from "@/components/ui";
import { cn } from "@/lib/format";
import { useToast } from "@/components/toast";

type NavItem = { label: string; href: string; icon: IconName; badge?: number; exact?: boolean };

export function DashboardShell({
  user,
  pendingComments,
  drafts,
  saved,
  children,
}: {
  user: { name: string; email: string; jobTitle: string; role: string };
  pendingComments: number;
  drafts: number;
  saved: number;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const nav: NavItem[] = [
    { label: "Overview", href: "/dashboard", icon: "dashboard", exact: true },
    { label: "Stories", href: "/dashboard/articles", icon: "article", badge: drafts },
    { label: "Sections", href: "/dashboard/categories", icon: "folder" },
    { label: "Comments", href: "/dashboard/comments", icon: "comment", badge: pendingComments },
    { label: "Reading list", href: "/dashboard/bookmarks", icon: "bookmark", badge: saved },
    { label: "Settings", href: "/dashboard/settings", icon: "settings" },
  ];

  function isActive(item: NavItem) {
    return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  async function logout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      toast.push("Signed out of the newsroom.");
      router.push("/login");
      router.refresh();
    } catch {
      toast.push("Could not sign out. Try again.", "error");
      setLoggingOut(false);
    }
  }

  const activeLabel = nav.find((item) => isActive(item))?.label ?? "Newsroom";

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
                  <Icon name={item.icon} className={cn("h-4.5 w-4.5 shrink-0", active ? "text-white" : "text-paper/45 group-hover:text-paper/80")} />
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
              onClick={logout}
              disabled={loggingOut}
              className="grid h-8 w-8 place-items-center rounded-lg text-paper/50 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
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
              <form action="/search" className="hidden items-center gap-2 rounded-full border border-line-strong bg-surface px-3 py-1.5 md:flex">
                <Icon name="search" className="h-3.5 w-3.5 text-ink-muted" />
                <input
                  name="q"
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
