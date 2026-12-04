import Link from "next/link";
import { BookmarkButton } from "@/components/public/bookmark-button";
import { Icon } from "@/components/icons";
import { cn, formatDate, formatNumber } from "@/lib/format";
import type { ArticleRow } from "@/lib/queries";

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

type CardProps = {
  article: ArticleRow;
  saved?: boolean;
  isAuthenticated?: boolean;
  variant?: "hero" | "feature" | "compact" | "ranked" | "row";
  rank?: number;
  className?: string;
};

export function ArticleCard({
  article,
  saved = false,
  isAuthenticated = false,
  variant = "feature",
  rank,
  className,
}: CardProps) {
  const href = `/article/${article.slug}`;
  const category = article.categoryName ?? "News";

  if (variant === "hero") {
    return (
      <article className={cn("group relative overflow-hidden rounded-2xl bg-ink", className)}>
        <Link href={href} className="block">
          <div className="relative aspect-[16/11] w-full overflow-hidden sm:aspect-[16/10]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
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
          <BookmarkButton articleId={article.id} initialSaved={saved} isAuthenticated={isAuthenticated} />
        </div>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className={cn("group flex items-start gap-3.5", className)}>
        <Link href={href} className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-paper-2 sm:h-[4.5rem] sm:w-24">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.imageUrl}
            alt=""
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em]" style={{ color: article.categoryAccent ?? "#D9482A" }}>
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
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt=""
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          </div>
          {article.status !== "published" ? (
            <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-ink">
              {article.status}
            </span>
          ) : null}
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
                initialSaved={saved}
                isAuthenticated={isAuthenticated}
                className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink"
              />
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className={cn("group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition hover:-translate-y-0.5 hover:shadow-lift", className)}>
      <Link href={href} className="relative block overflow-hidden">
        <div className="aspect-[16/10] w-full bg-paper-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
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
          <span className="flex shrink-0 items-center gap-1"><Icon name="clock" className="h-3 w-3" /> {article.readMinutes} min</span>
          <BookmarkButton
            articleId={article.id}
            initialSaved={saved}
            isAuthenticated={isAuthenticated}
            className="border-line-strong bg-surface text-ink-muted hover:border-ink hover:text-ink"
          />
        </div>
      </div>
    </article>
  );
}
