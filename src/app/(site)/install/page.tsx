import Link from "next/link";
import { Icon } from "@/components/icons";
import { SectionLabel } from "@/components/ui";

export const metadata = { title: "Install on Android & Windows" };

const steps = [
  {
    platform: "Android",
    icon: "download" as const,
    detail: "Chrome · Edge · Samsung Internet",
    items: [
      "Open kavoranews in Chrome on your Android phone.",
      "Tap the three-dot menu in the top-right corner.",
      "Choose “Add to Home screen” or “Install app”.",
      "Confirm — KavoraNews opens full screen, with alerts and offline shell.",
    ],
  },
  {
    platform: "Windows",
    icon: "globe" as const,
    detail: "Microsoft Edge · Chrome desktop",
    items: [
      "Open kavoranews in Microsoft Edge on Windows 10 or 11.",
      "Click the app icon in the address bar (or ⋯ → Apps → Install this site as an app).",
      "Name the shortcut KavoraNews and pin it to Start or the taskbar.",
      "Launch it like any desktop app — separate window, no browser chrome.",
    ],
  },
];

export default function InstallPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-8">
      <div className="overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-ink via-ink to-[#1c2736] p-7 text-paper sm:p-10">
        <SectionLabel className="text-accent">KavoraNews everywhere</SectionLabel>
        <h1 className="font-display mt-3 max-w-2xl text-3xl leading-tight text-white sm:text-5xl">
          Install the newsroom on Android and Windows.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-paper/70">
          KavoraNews is a progressive web app. No app store, no 90MB download — just the reporting, your reading
          list and the newsroom dashboard, wrapped in a native-feeling window.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-dark"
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

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { title: "Offline shell", body: "Previously opened pages stay reachable on a flaky connection.", icon: "shield" as const },
          { title: "Reading list", body: "Save stories on your phone and pick them up on your desktop.", icon: "bookmark" as const },
          { title: "Dashboard access", body: "Editor tools are available in the same installable app.", icon: "dashboard" as const },
        ].map((feature) => (
          <div key={feature.title} className="rounded-2xl border border-line bg-surface p-5">
            <Icon name={feature.icon} className="h-5 w-5 text-accent" />
            <p className="mt-3 text-sm font-semibold text-ink">{feature.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-ink-soft">{feature.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
