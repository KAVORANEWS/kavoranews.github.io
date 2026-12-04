import Link from "next/link";
import { Icon } from "@/components/icons";
import { SITE } from "@/lib/format";

export function SiteFooter({ categories }: { categories: Array<{ name: string; slug: string }> }) {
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
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{SITE.tagline}. Independent, reader-funded journalism from Sri Lanka.</p>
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
          <p>© {new Date().getFullYear()} KavoraNews (Pvt) Ltd. Demo application — stories are fictional.</p>
          <p className="flex items-center gap-2">
            <Icon name="download" className="h-3.5 w-3.5" /> Installable on Android & Windows
          </p>
        </div>
      </div>
    </footer>
  );
}
