import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function hashHref(path: string): string {
  if (!path.startsWith("/")) return `#/${path}`;
  return `#${path}`;
}

export function Link({
  href,
  children,
  className,
  onClick,
  ...rest
}: {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  "aria-label"?: string;
}) {
  return (
    <a href={hashHref(href)} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}

type Toast = { id: number; message: string; tone: "success" | "error" | "info" };

const ToastContext = createContext<{ push: (message: string, tone?: Toast["tone"]) => void }>({
  push: () => undefined,
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const push = useCallback((message: string, tone: Toast["tone"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 3600);
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm text-ink shadow-[0_18px_40px_-20px_rgba(17,22,31,0.55)] animate-fade-up",
              toast.tone === "success" && "border-emerald/25",
              toast.tone === "error" && "border-accent/30",
              toast.tone === "info" && "border-line-strong",
            )}
          >
            <span
              className={cn(
                "grid h-7 w-7 shrink-0 place-items-center rounded-full",
                toast.tone === "success" && "bg-emerald-soft text-emerald",
                toast.tone === "error" && "bg-accent-soft text-accent",
                toast.tone === "info" && "bg-paper-2 text-ink-soft",
              )}
            >
              <Icon
                name={toast.tone === "error" ? "close" : toast.tone === "info" ? "sparkles" : "check"}
                className="h-4 w-4"
              />
            </span>
            <p className="font-medium leading-snug">{toast.message}</p>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold tracking-wide text-paper",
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
    status === "published" || status === "approved"
      ? "bg-emerald-soft text-emerald border-emerald/20"
      : status === "draft" || status === "pending"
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
}: {
  label: string;
  value: string;
  hint?: string;
  icon: IconName;
  tone?: "default" | "accent" | "emerald" | "gold";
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
    </div>
  );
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
