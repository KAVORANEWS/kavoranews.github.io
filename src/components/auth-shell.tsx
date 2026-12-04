import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { SectionLabel } from "@/components/ui";

export function AuthShell({
  title,
  subtitle,
  children,
  side,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  side: "login" | "signup";
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-paper lg:flex">
        <div className="grain pointer-events-none absolute inset-0 opacity-40" />
        <Link href="/" className="relative flex items-center gap-2.5">
          <span className="font-display grid h-10 w-10 place-items-center rounded-xl bg-accent text-lg font-semibold text-white">
            K
          </span>
          <span className="font-display text-2xl text-white">
            Kavora<span className="text-accent">News</span>
          </span>
        </Link>

        <div className="relative max-w-md">
          <SectionLabel className="text-accent">The newsroom desk</SectionLabel>
          <h1 className="font-display mt-3 text-4xl leading-[1.1] text-white">
            {side === "login"
              ? "Good journalism starts with a well-run desk."
              : "Join a newsroom that ships every weekday."}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-paper/70">
            File stories, manage sections, moderate reader comments and keep your reading list in sync — all from one
            installable app for Android and Windows.
          </p>
          <ul className="mt-7 space-y-3 text-sm text-paper/80">
            {[
              "Full editorial workflow: draft → publish → archive",
              "Live comment moderation queue",
              "Reader-facing front page updates instantly",
              "Works offline once installed",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/20 text-accent">
                  <Icon name="check" className="h-3 w-3" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-4 text-[11px] text-paper/50">
          <span>© {new Date().getFullYear()} KavoraNews</span>
          <span className="h-1 w-1 rounded-full bg-paper/30" />
          <span>Editorial standards</span>
          <span className="h-1 w-1 rounded-full bg-paper/30" />
          <Link href="/install" className="transition hover:text-white">Get the app</Link>
        </div>
      </div>

      <div className="flex flex-col justify-center bg-paper px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-between lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <span className="font-display grid h-9 w-9 place-items-center rounded-lg bg-ink text-lg font-semibold text-paper">
                K
              </span>
              <span className="font-display text-xl text-ink">
                Kavora<span className="text-accent">News</span>
              </span>
            </Link>
            <Link href="/" className="text-xs font-semibold text-ink-muted hover:text-ink">
              Back to news
            </Link>
          </div>

          <div className="mt-8 lg:mt-0">
            <SectionLabel>{side === "login" ? "Sign in" : "Create account"}</SectionLabel>
            <h2 className="font-display mt-2 text-3xl text-ink sm:text-4xl">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{subtitle}</p>
            <div className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">{children}</div>
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-paper-2/70 px-4 py-3 text-[11px] text-ink-soft">
              <p>
                <span className="font-semibold text-ink">Demo editor:</span> editor@kavoranews.com / kavora1234
              </p>
              <Link href="/" className="flex shrink-0 items-center gap-1 font-semibold text-accent hover:underline">
                Read news <Icon name="arrowRight" className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
