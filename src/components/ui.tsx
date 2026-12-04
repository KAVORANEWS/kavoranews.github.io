import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { cn, initials } from "@/lib/format";

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid shrink-0 place-items-center rounded-full bg-ink font-semibold text-paper",
        "h-9 w-9 text-xs tracking-wide",
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function StatusPill({ status, className }: { status: string; className?: string }) {
  const tone =
    status === "published"
      ? "bg-emerald-soft text-emerald border-emerald/20"
      : status === "draft"
        ? "bg-gold-soft text-gold border-gold/25"
        : status === "approved"
          ? "bg-emerald-soft text-emerald border-emerald/20"
          : status === "pending"
            ? "bg-gold-soft text-gold border-gold/25"
            : status === "spam"
              ? "bg-accent-soft text-accent border-accent/20"
              : "bg-paper-2 text-ink-soft border-line-strong";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em]",
        tone,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
      {children}
    </span>
  );
}

export function EmptyState({
  icon = "article",
  title,
  description,
  action,
  className,
}: {
  icon?: IconName;
  title: string;
  description: string;
  action?: { label: string; href: string };
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface/60 px-6 py-14 text-center",
        className,
      )}
    >
      <span className="grid h-12 w-12 place-items-center rounded-full bg-paper-2 text-ink-soft">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <h3 className="font-display mt-4 text-xl text-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-ink-muted">{description}</p>
      {action ? (
        <Link
          href={action.href}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-accent"
        >
          {action.label}
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      ) : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
  children,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: IconName;
  tone?: "default" | "accent" | "emerald" | "gold";
  children?: ReactNode;
}) {
  const toneClass =
    tone === "accent"
      ? "bg-accent-soft text-accent"
      : tone === "emerald"
        ? "bg-emerald-soft text-emerald"
        : tone === "gold"
          ? "bg-gold-soft text-gold"
          : "bg-paper-2 text-ink-soft";
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-muted">{label}</p>
          <p className="font-display mt-2 text-3xl text-ink">{value}</p>
        </div>
        <span className={cn("grid h-9 w-9 place-items-center rounded-xl", toneClass)}>
          <Icon name={icon} className="h-4.5 w-4.5" />
        </span>
      </div>
      {hint ? <p className="mt-2 text-xs font-medium text-ink-muted">{hint}</p> : null}
      {children}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton", className)} aria-hidden="true" />;
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
      aria-hidden="true"
    />
  );
}

export function Breadcrumb({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
      {items.map((item, index) => (
        <span key={`${item.label}-${index}`} className="flex items-center gap-2">
          {item.href ? (
            <Link href={item.href} className="transition hover:text-accent">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-ink-soft">{item.label}</span>
          )}
          {index < items.length - 1 ? <span className="text-line-strong">/</span> : null}
        </span>
      ))}
    </nav>
  );
}
