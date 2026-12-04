import { useEffect, useState } from "react";
import { Icon } from "./icons";
import { Avatar, Breadcrumb, EmptyState, Link, SectionLabel, Spinner, cn, useToast } from "./ui";
import {
  SITE,
  formatDate,
  formatNumber,
  relativeTime,
  toParagraphs,
  type Category,
  type Comment,
  type EnrichedArticle,
  type SafeUser,
} from "./store";

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function SiteHeader({
  user,
  categories,
  pathname,
  onNavigate,
}: {
  user: SafeUser | null;
  categories: Category[];
  pathname: string;
  onNavigate: (path: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    onNavigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
    setSearchOpen(false);
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="hidden border-b border-white/10 bg-ink text-paper/70 sm:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-1.5 text-[11px] tracking-wide">
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" />
            Newsroom live ·{" "}
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          <div className="flex items-center gap-5">
            <span className="hidden items-center gap-1.5 md:flex">
              <Icon name="globe" className="h-3.5 w-3.5" /> Colombo 31°C
            </span>
            <Link href="/install" className="transition hover:text-white">
              Install app
            </Link>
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

export function SiteFooter({ categories }: { categories: Category[] }) {
  return (
    <footer className="mt-16 border-t border-line bg-ink text-paper/75">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="font-display grid h-9 w-9 place-items-center rounded-lg bg-accent text-lg font-semibold text-white">
              K
            </span>
            <span className="font-display text-xl text-white">
              Kavora<span className="text-accent">News</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            {SITE.tagline}. Independent, reader-funded journalism from Sri Lanka.
          </p>
          <div className="mt-5 flex items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3.5 py-2 text-xs font-semibold text-white transition hover:border-accent hover:text-accent"
            >
              <Icon name="dashboard" className="h-3.5 w-3.5" /> Newsroom dashboard
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
            >
              Join the desk
            </Link>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Sections</p>
          <ul className="mt-3 space-y-2 text-sm">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/category/${category.slug}`} className="transition hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Newsroom</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/dashboard/articles" className="transition hover:text-white">All stories</Link></li>
            <li><Link href="/dashboard/articles/new" className="transition hover:text-white">File a story</Link></li>
            <li><Link href="/dashboard/comments" className="transition hover:text-white">Comments desk</Link></li>
            <li><Link href="/dashboard/bookmarks" className="transition hover:text-white">Reading list</Link></li>
          </ul>
        </div>

        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50">Contact</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li className="flex items-start gap-2"><Icon name="mail" className="mt-0.5 h-3.5 w-3.5" />{SITE.email}</li>
            <li className="flex items-start gap-2"><Icon name="globe" className="mt-0.5 h-3.5 w-3.5" />{SITE.address}</li>
            <li className="flex items-start gap-2"><Icon name="shield" className="mt-0.5 h-3.5 w-3.5" />Editorial standards</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} KavoraNews (Pvt) Ltd. Interactive edition on GitHub Pages.</p>
          <Link href="/install" className="flex items-center gap-2 transition hover:text-white">
            <Icon name="download" className="h-3.5 w-3.5" /> Installable on Android & Windows
          </Link>
        </div>
      </div>
    </footer>
  );
}

export function NewsTicker({ headlines }: { headlines: Array<{ title: string; slug: string }> }) {
  if (!headlines.length) return null;
  const items = [...headlines, ...headlines];
  return (
    <div className="overflow-hidden border-b border-line bg-paper-2">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4">
        <span className="my-2 flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
          <Icon name="fire" className="h-3 w-3" /> Live wire
        </span>
        <div className="relative flex-1 overflow-hidden py-2">
          <div className="ticker-track flex w-max items-center gap-8 whitespace-nowrap">
            {items.map((headline, index) => (
              <Link
                key={`${headline.slug}-${index}`}
                href={`/article/${headline.slug}`}
                className="flex items-center gap-8 text-xs font-medium text-ink-soft transition hover:text-accent"
              >
                {headline.title}
                <span className="h-1 w-1 rounded-full bg-line-strong" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CategoryChip({ name, accent }: { name: string; accent: string | null }) {
  const color = accent ?? "#D9482A";
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]"
      style={{ backgroundColor: `${color}18`, color }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {name}
    </span>
  );
}

export function BookmarkButton({
  articleId,
  saved,
  isAuthenticated,
  onToggle,
  variant = "icon",
  className,
}: {
  articleId: number;
  saved: boolean;
  isAuthenticated: boolean;
  onToggle: (articleId: number) => void;
  variant?: "icon" | "pill";
  className?: string;
}) {
  const toast = useToast();

  function handle(event: React.MouseEvent) {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      toast.push("Sign in to save stories to your reading list.", "info");
      return;
    }
    onToggle(articleId);
  }

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={handle}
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
      onClick={handle}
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

export function ArticleCard({
  article,
  saved = false,
  isAuthenticated = false,
  onToggleBookmark,
  variant = "feature",
  rank,
  className,
}: {
  article: EnrichedArticle;
  saved?: boolean;
  isAuthenticated?: boolean;
  onToggleBookmark: (articleId: number) => void;
  variant?: "hero" | "feature" | "compact" | "ranked" | "row";
  rank?: number;
  className?: string;
}) {
  const href = `/article/${article.slug}`;
  const category = article.categoryName ?? "News";

  if (variant === "hero") {
    return (
      <article className={cn("group relative overflow-hidden rounded-2xl bg-ink", className)}>
        <Link href={href} className="block">
          <div className="relative aspect-[16/11] w-full overflow-hidden sm:aspect-[16/10]">
            <img
              src={article.imageUrl}
              alt=""
              className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-[1.03]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/5" />
          </div>
        </Link>
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
          <div className="flex items-center gap-2">
            <CategoryChip name={category} accent={article.categoryAccent} />
            {article.featured ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                <Icon name="spark" className="h-3 w-3" /> Lead
              </span>
            ) : null}
          </div>
          <Link href={href}>
            <h2 className="font-display mt-3 max-w-2xl text-[1.65rem] leading-[1.15] text-white transition group-hover:text-white/90 sm:text-4xl">
              {article.title}
            </h2>
          </Link>
          <p className="mt-2.5 hidden max-w-xl text-sm leading-relaxed text-white/70 sm:line-clamp-2">
            {article.excerpt}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium uppercase tracking-[0.08em] text-white/60">
            <span className="text-white/85">{article.authorName}</span>
            <span className="flex items-center gap-1">
              <Icon name="calendar" className="h-3.5 w-3.5" /> {formatDate(article.publishedAt)}
            </span>
            <span className="flex items-center gap-1">
              <Icon name="clock" className="h-3.5 w-3.5" /> {article.readMinutes} min read
            </span>
          </div>
        </div>
        <div className="absolute right-4 top-4 z-10">
          <BookmarkButton
            articleId={article.id}
            saved={saved}
            isAuthenticated={isAuthenticated}
            onToggle={onToggleBookmark}
          />
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className={cn("group flex items-start gap-3.5", className)}>
        <Link href={href} className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-paper-2 sm:h-[4.5rem] sm:w-24">
          <img
            src={article.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.12em]"
            style={{ color: article.categoryAccent ?? "#D9482A" }}
          >
            {category}
          </p>
          <Link href={href}>
            <h3 className="font-display mt-1 line-clamp-2 text-[0.98rem] leading-snug text-ink transition group-hover:text-accent">
              {article.title}
            </h3>
          </Link>
          <p className="mt-1 text-[11px] text-ink-muted">{formatDate(article.publishedAt)}</p>
        </div>
      </article>
    );
  }

  if (variant === "ranked") {
    return (
      <article className={cn("group flex items-start gap-3.5 py-3.5", className)}>
        <span className="font-display w-6 shrink-0 text-xl leading-none text-line-strong">
          {String(rank ?? 1).padStart(2, "0")}
        </span>
        <div className="min-w-0">
          <Link href={href}>
            <h3 className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink transition group-hover:text-accent">
              {article.title}
            </h3>
          </Link>
          <p className="mt-1 flex items-center gap-2 text-[11px] text-ink-muted">
            <span>{category}</span>
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span className="flex items-center gap-1">
              <Icon name="eye" className="h-3 w-3" /> {formatNumber(article.views)}
            </span>
          </p>
        </div>
      </article>
    );
  }

  if (variant === "row") {
    return (
      <article className={cn("group relative flex flex-col gap-5 sm:flex-row", className)}>
        <Link href={href} className="relative block w-full overflow-hidden rounded-xl bg-paper-2 sm:w-[15rem] sm:shrink-0">
          <div className="aspect-[16/10] w-full">
            <img
              src={article.imageUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          </div>
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <CategoryChip name={category} accent={article.categoryAccent} />
            <span className="text-[11px] text-ink-muted">{formatDate(article.publishedAt ?? article.createdAt)}</span>
          </div>
          <Link href={href}>
            <h3 className="font-display mt-2 text-xl leading-snug text-ink transition group-hover:text-accent">
              {article.title}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-soft">{article.excerpt}</p>
          <div className="mt-3 flex items-center gap-3 text-[11px] text-ink-muted">
            <span className="font-semibold text-ink-soft">{article.authorName}</span>
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span>{article.readMinutes} min read</span>
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span className="flex items-center gap-1"><Icon name="eye" className="h-3 w-3" /> {formatNumber(article.views)}</span>
            <span className="ml-auto">
              <BookmarkButton
                articleId={article.id}
                saved={saved}
                isAuthenticated={isAuthenticated}
                onToggle={onToggleBookmark}
                className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink"
              />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-lift",
        className,
      )}
    >
      <Link href={href} className="relative block overflow-hidden">
        <div className="aspect-[16/10] w-full bg-paper-2">
          <img
            src={article.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
        </div>
        <div className="absolute left-3 top-3">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-ink shadow-sm">
            {category}
          </span>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link href={href}>
          <h3 className="font-display text-[1.15rem] leading-snug text-ink transition group-hover:text-accent">
            {article.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">{article.excerpt}</p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px] text-ink-muted">
          <span className="truncate font-semibold text-ink-soft">{article.authorName}</span>
          <span className="flex shrink-0 items-center gap-1">
            <Icon name="clock" className="h-3 w-3" /> {article.readMinutes} min
          </span>
          <BookmarkButton
            articleId={article.id}
            saved={saved}
            isAuthenticated={isAuthenticated}
            onToggle={onToggleBookmark}
            className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink"
          />
        </div>
      </div>
    </article>
  );
}

function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState("error");
      return;
    }
    setState("loading");
    window.setTimeout(() => setState("done"), 500);
  }

  if (state === "done") {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-emerald/25 bg-emerald-soft/80 px-4 py-3 text-ink">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald text-white">
          <Icon name="check" className="h-4 w-4" />
        </span>
        <p className="text-xs font-semibold">You&apos;re on the list — The Kavora Brief lands at 6.30am.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setState("idle");
          }}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-line-strong bg-paper px-3 py-2.5 text-sm text-ink outline-none transition focus:border-ink"
        />
        <button
          type="submit"
          disabled={state === "loading"}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-accent-dark disabled:opacity-70"
        >
          {state === "loading" ? <Spinner /> : <Icon name="mail" className="h-3.5 w-3.5" />}
          Subscribe
        </button>
      </div>
      {state === "error" ? (
        <p className="text-xs font-medium text-accent">That email address does not look right.</p>
      ) : (
        <p className="text-[11px] text-paper/60">Free. No spam. Unsubscribe in one click.</p>
      )}
    </form>
  );
}

export function HomeView({
  articles,
  categories,
  savedIds,
  isAuthenticated,
  onToggleBookmark,
}: {
  articles: EnrichedArticle[];
  categories: Category[];
  savedIds: Set<number>;
  isAuthenticated: boolean;
  onToggleBookmark: (articleId: number) => void;
}) {
  const published = articles.filter((article) => article.status === "published");
  const lead = published.find((article) => article.featured) ?? published[0];
  const topShelf = published.filter((article) => article.id !== lead?.id).slice(0, 3);
  const latest = published.filter((article) => article.id !== lead?.id).slice(0, 6);
  const trending = [...published].sort((a, b) => b.views - a.views).slice(0, 5);
  const editorPick = published.find((article) => article.id !== lead?.id && article.imageUrl) ?? published[1];
  const spotlights = categories.slice(0, 3);
  const totalViews = published.reduce((sum, article) => sum + article.views, 0);

  return (
    <div>
      <NewsTicker headlines={published.slice(0, 6).map((a) => ({ title: a.title, slug: a.slug }))} />
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8">
        {!lead ? (
          <EmptyState
            icon="article"
            title="The newsroom is warming up"
            description="No stories have been published yet. Sign in to the dashboard and file the first front page."
            action={{ label: "Open the newsroom", href: "/dashboard" }}
          />
        ) : (
          <>
            <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
              <ArticleCard
                article={lead}
                variant="hero"
                saved={savedIds.has(lead.id)}
                isAuthenticated={isAuthenticated}
                onToggleBookmark={onToggleBookmark}
                className="min-h-[22rem]"
              />

              <aside className="flex flex-col rounded-2xl border border-line bg-surface p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <SectionLabel>Top shelf</SectionLabel>
                  <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> Updated now
                  </span>
                </div>
                <div className="mt-3 divide-y divide-line">
                  {topShelf.map((article) => (
                    <div key={article.id} className="py-3 first:pt-2">
                      <ArticleCard
                        article={article}
                        variant="compact"
                        saved={savedIds.has(article.id)}
                        isAuthenticated={isAuthenticated}
                        onToggleBookmark={onToggleBookmark}
                      />
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl bg-ink p-4 text-paper">
                  <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-paper/60">
                    <Icon name="trending" className="h-3.5 w-3.5" /> Readers this week
                  </p>
                  <p className="font-display mt-1 text-2xl">{formatNumber(totalViews)}</p>
                  <p className="mt-1 text-[11px] text-paper/60">
                    across {published.length} published {published.length === 1 ? "story" : "stories"} ·{" "}
                    {categories.length} sections
                  </p>
                </div>
              </aside>
            </div>

            <nav aria-label="Browse sections" className="mt-6 flex gap-2 overflow-x-auto pb-1">
              <Link
                href="/search"
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink"
              >
                <Icon name="layers" className="h-3.5 w-3.5" /> All stories
              </Link>
              {categories.map((category) => {
                const count = published.filter((article) => article.categoryId === category.id).length;
                return (
                  <Link
                    key={category.id}
                    href={`/category/${category.slug}`}
                    className="group flex shrink-0 items-center gap-2 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: category.accent }} />
                    {category.name}
                    <span className="text-[10px] text-ink-muted">{count}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_20rem]">
              <section id="latest">
                <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
                  <div>
                    <SectionLabel>The latest</SectionLabel>
                    <h2 className="font-display mt-1.5 text-3xl text-ink">Fresh from the desk</h2>
                  </div>
                  <Link
                    href="/search"
                    className="hidden items-center gap-1.5 text-xs font-semibold text-ink-soft transition hover:text-accent sm:flex"
                  >
                    All reporting <Icon name="arrowRight" className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="divide-y divide-line">
                  {latest.map((article) => (
                    <ArticleCard
                      key={article.id}
                      article={article}
                      variant="row"
                      saved={savedIds.has(article.id)}
                      isAuthenticated={isAuthenticated}
                      onToggleBookmark={onToggleBookmark}
                      className="py-5"
                    />
                  ))}
                </div>
              </section>

              <aside className="space-y-5">
                <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                  <div className="flex items-center justify-between">
                    <SectionLabel>Most read</SectionLabel>
                    <Icon name="trending" className="h-4 w-4 text-accent" />
                  </div>
                  <div className="mt-2 divide-y divide-line">
                    {trending.map((article, index) => (
                      <ArticleCard
                        key={article.id}
                        article={article}
                        variant="ranked"
                        rank={index + 1}
                        onToggleBookmark={onToggleBookmark}
                      />
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-ink bg-ink p-5 text-paper shadow-card">
                  <SectionLabel className="text-accent">The Kavora Brief</SectionLabel>
                  <h3 className="font-display mt-2 text-xl leading-snug text-white">
                    The island&apos;s news, in one sharp email.
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-paper/70">
                    Six stories and one chart, delivered every weekday at 6.30am.
                  </p>
                  <div className="mt-4">
                    <NewsletterForm />
                  </div>
                </div>

                {editorPick ? (
                  <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                    <SectionLabel>Editor&apos;s pick</SectionLabel>
                    <Link href={`/article/${editorPick.slug}`} className="group mt-3 block">
                      <div className="overflow-hidden rounded-xl">
                        <img
                          src={editorPick.imageUrl}
                          alt=""
                          className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <h3 className="font-display mt-3 text-lg leading-snug text-ink transition group-hover:text-accent">
                        {editorPick.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{editorPick.excerpt}</p>
                    </Link>
                  </div>
                ) : null}
              </aside>
            </div>

            <section className="mt-12">
              <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
                <div>
                  <SectionLabel>Section spotlights</SectionLabel>
                  <h2 className="font-display mt-1.5 text-2xl text-ink">Go deeper on the beats</h2>
                </div>
              </div>
              <div className="mt-5 grid gap-5 md:grid-cols-3">
                {spotlights.map((category) => {
                  const items = published.filter((article) => article.categoryId === category.id).slice(0, 3);
                  const count = published.filter((article) => article.categoryId === category.id).length;
                  return (
                    <div key={category.id} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em]"
                          style={{ backgroundColor: `${category.accent}18`, color: category.accent }}
                        >
                          {category.name}
                        </span>
                        <Link
                          href={`/category/${category.slug}`}
                          className="text-[11px] font-semibold text-ink-muted transition hover:text-accent"
                        >
                          {count} stories
                        </Link>
                      </div>
                      <div className="mt-3 divide-y divide-line">
                        {items.length ? (
                          items.map((article) => (
                            <div key={article.id} className="py-2.5 first:pt-0">
                              <ArticleCard
                                article={article}
                                variant="compact"
                                saved={savedIds.has(article.id)}
                                isAuthenticated={isAuthenticated}
                                onToggleBookmark={onToggleBookmark}
                              />
                            </div>
                          ))
                        ) : (
                          <p className="py-4 text-xs text-ink-muted">No stories in this section yet.</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="mt-12 overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-ink via-ink to-[#1c2736] p-6 text-paper sm:p-8">
              <div className="grid gap-6 sm:grid-cols-[1.4fr_1fr] sm:items-center">
                <div>
                  <SectionLabel className="text-accent">Install KavoraNews</SectionLabel>
                  <h2 className="font-display mt-2 text-2xl leading-tight text-white sm:text-3xl">
                    A newsroom in your pocket — and on your desktop.
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/70">
                    KavoraNews installs as a full-screen app on Android and Windows. Same reporting, same reading
                    list, no app store required.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href="/install"
                      className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
                    >
                      <Icon name="download" className="h-4 w-4" /> Installation guide
                    </Link>
                    <Link
                      href="/dashboard"
                      className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:border-white"
                    >
                      <Icon name="dashboard" className="h-4 w-4" /> Open dashboard
                    </Link>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                    <Icon name="download" className="mx-auto h-5 w-5 text-accent" />
                    <p className="mt-2 text-xs font-semibold text-white">Android</p>
                    <p className="mt-0.5 text-[11px] text-paper/60">Chrome → Install app</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                    <Icon name="globe" className="mx-auto h-5 w-5 text-accent" />
                    <p className="mt-2 text-xs font-semibold text-white">Windows</p>
                    <p className="mt-0.5 text-[11px] text-paper/60">Edge → Install app</p>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}

export function ArticleView({
  slug,
  articles,
  comments,
  savedIds,
  isAuthenticated,
  onToggleBookmark,
  onSubmitComment,
  onViewArticle,
}: {
  slug: string;
  articles: EnrichedArticle[];
  comments: Comment[];
  savedIds: Set<number>;
  isAuthenticated: boolean;
  onToggleBookmark: (articleId: number) => void;
  onSubmitComment: (articleId: number, authorName: string, body: string) => void;
  onViewArticle: (articleId: number) => void;
}) {
  const [progress, setProgress] = useState(0);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [commentDone, setCommentDone] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const toast = useToast();

  const article = articles.find((item) => item.slug === slug);

  useEffect(() => {
    if (article) onViewArticle(article.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  useEffect(() => {
    function onScroll() {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(100, (window.scrollY / height) * 100) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!article || (article.status !== "published" && !isAuthenticated)) {
    return <NotFoundView />;
  }

  const approvedComments = comments.filter(
    (comment) => comment.articleId === article.id && comment.status === "approved",
  );
  const related = articles
    .filter((item) => item.status === "published" && item.id !== article.id)
    .sort((a, b) => (a.categoryId === article.categoryId ? -1 : b.categoryId === article.categoryId ? 1 : 0))
    .slice(0, 3);
  const paragraphs = toParagraphs(article.content);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setCommentError(null);
    if (commentBody.trim().length < 4) {
      setCommentError("Please write a little more before posting.");
      return;
    }
    onSubmitComment(article!.id, commentAuthor.trim() || "Anonymous reader", commentBody.trim());
    setCommentBody("");
    setCommentDone(true);
    toast.push("Comment submitted for moderation. Review it in the dashboard!");
  }

  return (
    <div>
      <div className="fixed inset-x-0 top-0 z-[60] h-0.5 bg-transparent">
        <div className="h-full bg-accent transition-[width] duration-150 ease-out" style={{ width: `${progress}%` }} />
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-6">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            { label: article.categoryName ?? "News", href: `/category/${article.categorySlug ?? ""}` },
            { label: article.title },
          ]}
        />
      </div>

      <article className="mx-auto mt-5 max-w-7xl px-4">
        {article.status !== "published" ? (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-gold/30 bg-gold-soft px-4 py-3 text-xs font-semibold text-gold">
            <Icon name="eye" className="h-4 w-4" />
            Preview mode — this story is a {article.status} and is not visible to readers.
          </div>
        ) : null}

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryChip name={article.categoryName ?? "News"} accent={article.categoryAccent} />
              <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-ink-muted">
                {formatDate(article.publishedAt ?? article.createdAt)} · {article.readMinutes} min read
              </span>
            </div>
            <h1 className="font-display mt-3 max-w-4xl text-[2rem] leading-[1.08] text-ink sm:text-[2.9rem]">
              {article.title}
            </h1>
            <p className="mt-3 max-w-3xl text-[1.02rem] leading-relaxed text-ink-soft sm:text-lg">{article.excerpt}</p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
              <div className="flex items-center gap-3">
                <Avatar name={article.authorName} />
                <div>
                  <p className="text-sm font-semibold text-ink">{article.authorName}</p>
                  <p className="text-[11px] text-ink-muted">
                    KavoraNews · {formatNumber(article.views)} reads · {relativeTime(article.publishedAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <BookmarkButton
                  articleId={article.id}
                  saved={savedIds.has(article.id)}
                  isAuthenticated={isAuthenticated}
                  onToggle={onToggleBookmark}
                  variant="pill"
                />
                <a
                  href={`mailto:?subject=${encodeURIComponent(article.title)}`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-line-strong bg-surface text-ink-soft transition hover:border-ink hover:text-ink"
                  aria-label="Share by email"
                >
                  <Icon name="mail" className="h-4 w-4" />
                </a>
              </div>
            </div>

            <figure className="mt-6">
              <div className="overflow-hidden rounded-2xl bg-paper-2">
                <img src={article.imageUrl} alt="" className="aspect-[16/9] w-full object-cover" />
              </div>
              <figcaption className="mt-2 text-[11px] text-ink-muted">
                {article.categoryName ?? "KavoraNews"} coverage · Photo: Pexels
              </figcaption>
            </figure>

            <div className="prose-kavora mt-7 max-w-[44rem]">
              {paragraphs.map((block, index) => {
                if (block.type === "heading") {
                  return (
                    <h2 key={index} className="font-display mt-8 mb-3 text-2xl text-ink">
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === "quote") {
                  return (
                    <blockquote
                      key={index}
                      className="my-6 border-l-2 border-accent pl-4 text-lg italic leading-relaxed text-ink-soft"
                    >
                      {block.text}
                    </blockquote>
                  );
                }
                return <p key={index}>{block.text}</p>;
              })}
            </div>

            {article.tags.length ? (
              <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-line pt-5">
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Filed under</span>
                {article.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    className="rounded-full border border-line-strong bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-soft transition hover:border-ink hover:text-ink"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <section className="mt-10" id="comments">
              <div className="flex items-center justify-between border-b border-line pb-3">
                <div>
                  <SectionLabel>The conversation</SectionLabel>
                  <h2 className="font-display mt-1 text-2xl text-ink">
                    Reader comments <span className="text-ink-muted">({approvedComments.length})</span>
                  </h2>
                </div>
              </div>

              <div className="mt-4">
                {commentDone ? (
                  <div className="flex items-start gap-3 rounded-xl border border-emerald/25 bg-emerald-soft/60 p-4">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald text-white">
                      <Icon name="check" className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">Thank you — your comment is in the queue.</p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        Moderators can approve it right away inside the{" "}
                        <Link href="/dashboard/comments" className="font-semibold text-accent underline">
                          comments desk
                        </Link>
                        .
                      </p>
                      <button
                        type="button"
                        onClick={() => setCommentDone(false)}
                        className="mt-2 text-xs font-semibold text-accent hover:underline"
                      >
                        Write another
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={submit} className="rounded-xl border border-line bg-surface p-4 shadow-card">
                    <p className="text-sm font-semibold text-ink">Join the conversation</p>
                    <p className="mt-0.5 text-xs text-ink-muted">Comments are moderated by the KavoraNews desk.</p>
                    <div className="mt-3 grid gap-2.5">
                      <input
                        value={commentAuthor}
                        onChange={(event) => setCommentAuthor(event.target.value)}
                        placeholder="Your name (optional)"
                        className="w-full rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none transition focus:border-ink"
                      />
                      <textarea
                        value={commentBody}
                        onChange={(event) => setCommentBody(event.target.value)}
                        rows={3}
                        placeholder="Share your perspective…"
                        className="w-full resize-y rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none transition focus:border-ink"
                      />
                    </div>
                    {commentError ? <p className="mt-2 text-xs font-medium text-accent">{commentError}</p> : null}
                    <div className="mt-3 flex items-center justify-between gap-3">
                      <span className="text-[11px] text-ink-muted">Be civil. Stay on the story.</span>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
                      >
                        <Icon name="comment" className="h-3.5 w-3.5" /> Post comment
                      </button>
                    </div>
                  </form>
                )}
              </div>

              <div className="mt-5 space-y-3">
                {approvedComments.length ? (
                  approvedComments.map((comment) => (
                    <div key={comment.id} className="rounded-xl border border-line bg-surface p-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={comment.authorName} className="h-7 w-7 text-[10px]" />
                        <p className="text-sm font-semibold text-ink">{comment.authorName}</p>
                        <span className="text-[11px] text-ink-muted">{relativeTime(comment.createdAt)}</span>
                        <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-emerald-soft px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald">
                          <Icon name="check" className="h-3 w-3" /> Verified
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{comment.body}</p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl border border-dashed border-line-strong bg-surface/60 px-4 py-6 text-center text-sm text-ink-muted">
                    No comments yet — be the first to weigh in.
                  </p>
                )}
              </div>
            </section>
          </div>

          <aside className="space-y-5">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <SectionLabel>About the writer</SectionLabel>
              <div className="mt-3 flex items-center gap-3">
                <Avatar name={article.authorName} className="h-11 w-11 text-sm" />
                <div>
                  <p className="text-sm font-semibold text-ink">{article.authorName}</p>
                  <p className="text-[11px] text-ink-muted">KavoraNews newsroom</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-soft">
                Reporting for KavoraNews from Colombo. This story is part of our reader-funded coverage.
              </p>
              <Link
                href="/signup"
                className="mt-4 flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent"
              >
                <Icon name="sparkles" className="h-3.5 w-3.5" /> Support the newsroom
              </Link>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <SectionLabel>Read next</SectionLabel>
              <div className="mt-2 divide-y divide-line">
                {related.map((item) => (
                  <div key={item.id} className="py-3 first:pt-1">
                    <ArticleCard
                      article={item}
                      variant="compact"
                      saved={savedIds.has(item.id)}
                      isAuthenticated={isAuthenticated}
                      onToggleBookmark={onToggleBookmark}
                    />
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}

export function CategoryView({
  slug,
  categories,
  articles,
  savedIds,
  isAuthenticated,
  onToggleBookmark,
}: {
  slug: string;
  categories: Category[];
  articles: EnrichedArticle[];
  savedIds: Set<number>;
  isAuthenticated: boolean;
  onToggleBookmark: (articleId: number) => void;
}) {
  const category = categories.find((item) => item.slug === slug);
  if (!category) return <NotFoundView />;

  const list = articles.filter((item) => item.status === "published" && item.categoryId === category.id);
  const views = list.reduce((sum, item) => sum + item.views, 0);
  const lead = list[0];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: category.name }]} />
      <header
        className="mt-4 overflow-hidden rounded-2xl border border-line p-6 sm:p-8"
        style={{ background: `linear-gradient(135deg, ${category.accent}14, #fffdf9 65%)` }}
      >
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <span
              className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em]"
              style={{ backgroundColor: `${category.accent}1f`, color: category.accent }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: category.accent }} />
              Section
            </span>
            <h1 className="font-display mt-2 text-4xl text-ink sm:text-5xl">{category.name}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">{category.description}</p>
          </div>
          <div className="flex gap-5 text-center">
            <div>
              <p className="font-display text-2xl text-ink">{formatNumber(list.length)}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Stories</p>
            </div>
            <div>
              <p className="font-display text-2xl text-ink">{formatNumber(views)}</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-muted">Reads</p>
            </div>
          </div>
        </div>
      </header>

      {list.length ? (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_19rem]">
          <div className="space-y-7">
            {lead ? (
              <ArticleCard
                article={lead}
                variant="hero"
                saved={savedIds.has(lead.id)}
                isAuthenticated={isAuthenticated}
                onToggleBookmark={onToggleBookmark}
              />
            ) : null}
            <div className="grid gap-5 sm:grid-cols-2">
              {list.slice(1).map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  saved={savedIds.has(article.id)}
                  isAuthenticated={isAuthenticated}
                  onToggleBookmark={onToggleBookmark}
                />
              ))}
            </div>
          </div>
          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <SectionLabel>Other sections</SectionLabel>
              <div className="mt-3 space-y-1">
                {categories
                  .filter((item) => item.slug !== slug)
                  .map((item) => (
                    <Link
                      key={item.id}
                      href={`/category/${item.slug}`}
                      className="flex items-center justify-between rounded-lg px-2 py-2 text-sm text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                    >
                      <span className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.accent }} />
                        {item.name}
                      </span>
                      <span className="text-[11px] text-ink-muted">
                        {articles.filter((a) => a.status === "published" && a.categoryId === item.id).length}
                      </span>
                    </Link>
                  ))}
              </div>
            </div>
          </aside>
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon="folder"
            title={`No ${category.name.toLowerCase()} stories yet`}
            description="This section is ready and waiting for its first filing."
            action={{ label: "Browse all stories", href: "/search" }}
          />
        </div>
      )}
    </div>
  );
}

export function SearchView({
  initialQuery,
  initialCategory,
  categories,
  articles,
  savedIds,
  isAuthenticated,
  onToggleBookmark,
  onNavigate,
}: {
  initialQuery: string;
  initialCategory: string;
  categories: Category[];
  articles: EnrichedArticle[];
  savedIds: Set<number>;
  isAuthenticated: boolean;
  onToggleBookmark: (articleId: number) => void;
  onNavigate: (path: string) => void;
}) {
  const [query, setQuery] = useState(initialQuery);
  useEffect(() => setQuery(initialQuery), [initialQuery]);

  const term = initialQuery.trim().toLowerCase();
  const results = articles.filter((article) => {
    if (article.status !== "published") return false;
    if (initialCategory && article.categorySlug !== initialCategory) return false;
    if (!term) return true;
    return (
      article.title.toLowerCase().includes(term) ||
      article.excerpt.toLowerCase().includes(term) ||
      article.authorName.toLowerCase().includes(term) ||
      article.tags.some((tag) => tag.toLowerCase().includes(term))
    );
  });

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (initialCategory) params.set("category", initialCategory);
    const qs = params.toString();
    onNavigate(qs ? `/search?${qs}` : "/search");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6">
      <div className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
        <SectionLabel>The archive</SectionLabel>
        <h1 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
          {initialQuery ? <>Results for “{initialQuery}”</> : "Search every KavoraNews story"}
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted">
          {results.length} {results.length === 1 ? "story" : "stories"} in the archive
          {initialCategory ? ` · ${categories.find((item) => item.slug === initialCategory)?.name ?? initialCategory}` : ""}
        </p>
        <form onSubmit={submit} className="mt-5 flex flex-col gap-2 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-line-strong bg-paper px-3.5 py-2.5">
            <Icon name="search" className="h-4 w-4 text-ink-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try “tourism”, “cricket” or a reporter’s name"
              className="w-full bg-transparent text-sm outline-none placeholder:text-ink-muted"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-ink px-5 py-2.5 text-sm font-semibold text-paper transition hover:bg-accent"
          >
            Search
          </button>
        </form>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={initialQuery ? `/search?q=${encodeURIComponent(initialQuery)}` : "/search"}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              !initialCategory
                ? "border-ink bg-ink text-paper"
                : "border-line-strong text-ink-soft hover:border-ink hover:text-ink",
            )}
          >
            All sections
          </Link>
          {categories.map((item) => (
            <Link
              key={item.id}
              href={`/search?category=${item.slug}${initialQuery ? `&q=${encodeURIComponent(initialQuery)}` : ""}`}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                initialCategory === item.slug
                  ? "border-ink bg-ink text-paper"
                  : "border-line-strong text-ink-soft hover:border-ink hover:text-ink",
              )}
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-7">
        {results.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                saved={savedIds.has(article.id)}
                isAuthenticated={isAuthenticated}
                onToggleBookmark={onToggleBookmark}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="search"
            title="Nothing matched that search"
            description="Try a shorter query, a reporter's name, or browse a section instead."
            action={{ label: "Back to the front page", href: "/" }}
          />
        )}
      </div>
    </div>
  );
}

export function InstallView({
  installPrompt,
  onTriggerInstall,
}: {
  installPrompt: BeforeInstallPromptEvent | null;
  onTriggerInstall: () => void;
}) {
  const steps = [
    {
      platform: "Android",
      icon: "download" as const,
      detail: "Chrome · Edge · Samsung Internet",
      items: [
        "Open KavoraNews in Chrome on your Android phone.",
        "Tap “Install KavoraNews app” below or open Chrome’s three-dot menu.",
        "Choose “Add to Home screen” or “Install app”.",
        "Confirm — KavoraNews launches full screen with offline support.",
      ],
    },
    {
      platform: "Windows",
      icon: "globe" as const,
      detail: "Microsoft Edge · Chrome desktop",
      items: [
        "Open KavoraNews in Microsoft Edge or Chrome on Windows 10/11.",
        "Click “Install KavoraNews app” below or the app icon in the address bar.",
        "Name the shortcut KavoraNews and pin it to Start or your taskbar.",
        "Launch it like any native desktop app — clean standalone window.",
      ],
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <div className="overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-ink via-ink to-[#1c2736] p-7 text-paper sm:p-10">
        <SectionLabel className="text-accent">KavoraNews everywhere</SectionLabel>
        <h1 className="font-display mt-3 max-w-2xl text-3xl leading-tight text-white sm:text-5xl">
          Install the newsroom on Android and Windows.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/70">
          KavoraNews is an installable Progressive Web App. No app store, no 90MB download — just the reporting,
          your reading list and the newsroom dashboard in a native-feeling window.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {installPrompt ? (
            <button
              type="button"
              onClick={onTriggerInstall}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-dark"
            >
              <Icon name="download" className="h-4 w-4" /> Install KavoraNews app now
            </button>
          ) : null}
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-paper-2"
          >
            <Icon name="article" className="h-4 w-4" /> Start reading
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2.5 text-sm font-semibold text-white transition hover:border-white"
          >
            <Icon name="dashboard" className="h-4 w-4" /> Newsroom dashboard
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {steps.map((step, index) => (
          <div key={step.platform} className="rounded-2xl border border-line bg-surface p-6 shadow-card">
            <div className="flex items-center justify-between">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-paper-2 text-ink">
                <Icon name={step.icon} className="h-5 w-5" />
              </span>
              <span className="font-display text-3xl text-line-strong">{String(index + 1).padStart(2, "0")}</span>
            </div>
            <h2 className="font-display mt-4 text-2xl text-ink">{step.platform}</h2>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-muted">{step.detail}</p>
            <ol className="mt-4 space-y-2.5">
              {step.items.map((item, itemIndex) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-ink-soft">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-soft text-[10px] font-bold text-accent">
                    {itemIndex + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NotFoundView() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-surface p-8 text-center shadow-lift sm:p-12">
        <p className="font-display text-6xl text-line-strong">404</p>
        <h1 className="font-display mt-2 text-2xl text-ink">That page has been spiked.</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          The story may have been renamed, unpublished or moved to the archive.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
          >
            <Icon name="article" className="h-3.5 w-3.5" /> Front page
          </Link>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink"
          >
            <Icon name="search" className="h-3.5 w-3.5" /> Search the archive
          </Link>
        </div>
      </div>
    </div>
  );
}
