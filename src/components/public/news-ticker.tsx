import Link from "next/link";
import { Icon } from "@/components/icons";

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
