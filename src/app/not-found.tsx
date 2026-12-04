import Link from "next/link";
import { Icon } from "@/components/icons";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-line bg-surface p-8 text-center shadow-lift sm:p-12">
        <Link href="/" className="inline-flex items-center gap-2.5">
          <span className="font-display grid h-10 w-10 place-items-center rounded-xl bg-ink text-lg font-semibold text-paper">
            K
          </span>
          <span className="font-display text-2xl text-ink">
            Kavora<span className="text-accent">News</span>
          </span>
        </Link>
        <p className="font-display mt-8 text-6xl text-line-strong">404</p>
        <h1 className="font-display mt-2 text-2xl text-ink">That page has been spiked.</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-soft">
          The story may have been renamed, unpublished or moved to the archive. Try the front page or search the
          newsroom.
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
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink"
          >
            <Icon name="dashboard" className="h-3.5 w-3.5" /> Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
