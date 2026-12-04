import { useState } from "react";
import { Icon } from "./icons";
import { Link, SectionLabel, Spinner, useToast } from "./ui";
import { DEMO_EMAIL, DEMO_PASSWORD } from "./store";

export function AuthView({
  mode,
  onLogin,
  onSignup,
}: {
  mode: "login" | "signup";
  onLogin: (email: string, password: string) => string | null;
  onSignup: (name: string, email: string, password: string) => string | null;
}) {
  const isLogin = mode === "login";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    window.setTimeout(() => {
      const err = isLogin ? onLogin(email, password) : onSignup(name, email, password);
      if (err) {
        setError(err);
        setLoading(false);
        return;
      }
      toast.push(isLogin ? "Welcome back to the newsroom." : "Account created — welcome aboard.");
    }, 250);
  }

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
            {isLogin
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
          <Link href="/install" className="transition hover:text-white">
            Get the app
          </Link>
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
            <SectionLabel>{isLogin ? "Sign in" : "Create account"}</SectionLabel>
            <h2 className="font-display mt-2 text-3xl text-ink sm:text-4xl">
              {isLogin ? "Welcome back to the desk" : "Get your byline in the system"}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {isLogin
                ? "Sign in to file stories, manage sections and moderate the conversation."
                : "Create a newsroom account to publish reporting and curate your reading list."}
            </p>

            <div className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6">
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
                  {loading
                    ? isLogin
                      ? "Signing in…"
                      : "Creating account…"
                    : isLogin
                      ? "Sign in to the newsroom"
                      : "Create my account"}
                </button>

                {isLogin ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail(DEMO_EMAIL);
                      setPassword(DEMO_PASSWORD);
                      setError(null);
                    }}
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
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-line bg-paper-2/70 px-4 py-3 text-[11px] text-ink-soft">
              <p>
                <span className="font-semibold text-ink">Demo editor:</span> {DEMO_EMAIL} / {DEMO_PASSWORD}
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
