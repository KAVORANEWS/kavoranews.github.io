"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/toast";
import { cn, readingTime } from "@/lib/format";

export type ArticleFormValues = {
  id?: number;
  title: string;
  excerpt: string;
  content: string;
  categoryId: number | null;
  imageUrl: string;
  status: string;
  featured: boolean;
  tags: string[];
  authorName?: string;
  slug?: string;
  views?: number;
};

const PRESET_IMAGES = [
  { label: "Colombo", url: "https://images.pexels.com/photos/36701050/pexels-photo-36701050.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Tea country", url: "https://images.pexels.com/photos/36847090/pexels-photo-36847090.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Tech", url: "https://images.pexels.com/photos/5480781/pexels-photo-5480781.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Cricket", url: "https://images.pexels.com/photos/31131696/pexels-photo-31131696.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Culture", url: "https://images.pexels.com/photos/36638332/pexels-photo-36638332.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
  { label: "Climate", url: "https://images.pexels.com/photos/19850002/pexels-photo-19850002.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=760&w=1200" },
];

export function ArticleForm({
  mode,
  categories,
  initial,
  authorName,
}: {
  mode: "create" | "edit";
  categories: Array<{ id: number; name: string; accent: string }>;
  initial?: ArticleFormValues;
  authorName: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [content, setContent] = useState(initial?.content ?? "");
  const [categoryId, setCategoryId] = useState<number | null>(initial?.categoryId ?? categories[0]?.id ?? null);
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? PRESET_IMAGES[0].url);
  const [status, setStatus] = useState(initial?.status ?? "draft");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [loading, setLoading] = useState<"draft" | "publish" | null>(null);
  const [error, setError] = useState<string | null>(null);

  const category = categories.find((item) => item.id === categoryId);
  const wordCount = useMemo(() => content.trim().split(/\s+/).filter(Boolean).length, [content]);
  const minutes = readingTime(content || "one");
  const slugPreview = title
    .toLowerCase()
    .replace(/['",:.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);

  async function save(intent: "draft" | "publish") {
    setError(null);
    if (title.trim().length < 6) return setError("The headline needs at least 6 characters.");
    if (excerpt.trim().length < 10) return setError("Add a summary of at least 10 characters.");
    if (content.trim().length < 40) return setError("The story body needs at least 40 characters.");

    setLoading(intent);
    const nextStatus = intent === "publish" ? "published" : "draft";
    const payload = {
      title,
      excerpt,
      content,
      categoryId,
      imageUrl,
      status: nextStatus,
      featured,
      tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
    };

    try {
      const response = await fetch(
        mode === "create" ? "/api/articles" : `/api/articles/${initial?.id}`,
        {
          method: mode === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save the story.");
      toast.push(intent === "publish" ? "Story published to the front page." : "Draft saved.");
      router.push("/dashboard/articles");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the story.");
      setLoading(null);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-4">
        {error ? (
          <div className="flex items-start gap-2 rounded-xl border border-accent/25 bg-accent-soft px-3.5 py-2.5 text-xs font-medium text-accent">
            <Icon name="close" className="mt-0.5 h-3.5 w-3.5 shrink-0" /> {error}
          </div>
        ) : null}

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Headline</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Write a headline that earns the click"
              className="font-display mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-3 text-xl text-ink outline-none transition focus:border-ink"
            />
          </label>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            Slug preview: <span className="font-mono text-ink-soft">/article/{slugPreview || "your-story"}</span>
          </p>

          <label className="mt-4 block">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Standfirst / summary</span>
            <textarea
              value={excerpt}
              onChange={(event) => setExcerpt(event.target.value)}
              rows={2}
              placeholder="One or two sentences that tell readers why this matters."
              className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-ink"
            />
          </label>

          <label className="mt-4 block">
            <span className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Story body</span>
              <span className="text-[11px] text-ink-muted">
                {wordCount} words · {minutes} min read
              </span>
            </span>
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              rows={16}
              placeholder={"Open with the news.\n\n## Add subheads with two hashes\n\n> Pull quotes start with a greater-than sign.\n\nSeparate paragraphs with a blank line."}
              className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-3 font-mono text-[13px] leading-relaxed outline-none transition focus:border-ink"
            />
          </label>
          <p className="mt-1.5 text-[11px] text-ink-muted">
            Light formatting supported: <span className="font-mono">## heading</span> and{" "}
            <span className="font-mono">&gt; quote</span>.
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Lead image</p>
          <input
            value={imageUrl}
            onChange={(event) => setImageUrl(event.target.value)}
            placeholder="https://…"
            className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-xs outline-none transition focus:border-ink"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            {PRESET_IMAGES.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => setImageUrl(preset.url)}
                className={cn(
                  "h-12 w-16 overflow-hidden rounded-lg border-2 transition",
                  imageUrl === preset.url ? "border-accent" : "border-transparent opacity-70 hover:opacity-100",
                )}
                title={preset.label}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preset.url} alt={preset.label} className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Publication</p>
          <label className="mt-3 block">
            <span className="text-xs font-medium text-ink-soft">Section</span>
            <select
              value={categoryId ?? ""}
              onChange={(event) => setCategoryId(event.target.value ? Number(event.target.value) : null)}
              className="mt-1 w-full rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
            >
              <option value="">Unfiled</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>

          <label className="mt-3 block">
            <span className="text-xs font-medium text-ink-soft">Tags</span>
            <input
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="Colombo, Trade, Policy"
              className="mt-1 w-full rounded-lg border border-line-strong bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
            />
            <span className="mt-1 block text-[10px] text-ink-muted">Comma separated, up to 8.</span>
          </label>

          <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5">
            <input
              type="checkbox"
              checked={featured}
              onChange={(event) => setFeatured(event.target.checked)}
              className="mt-0.5 h-4 w-4 accent-[#d9482a]"
            />
            <span>
              <span className="block text-xs font-semibold text-ink">Feature on the front page</span>
              <span className="block text-[10px] text-ink-muted">Pins this story to the lead slot.</span>
            </span>
          </label>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-paper-2 px-3 py-2 text-xs">
            <span className="text-ink-soft">Current status</span>
            <span className="font-semibold capitalize text-ink">{status}</span>
          </div>

          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => save("publish")}
              disabled={loading !== null}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-accent disabled:opacity-60"
            >
              {loading === "publish" ? <Spinner /> : <Icon name="check" className="h-4 w-4" />}
              {mode === "create" ? "Publish story" : status === "published" ? "Update live story" : "Publish now"}
            </button>
            <button
              type="button"
              onClick={() => save("draft")}
              disabled={loading !== null}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-line-strong px-4 py-2.5 text-sm font-semibold text-ink-soft transition hover:border-ink hover:text-ink disabled:opacity-60"
            >
              {loading === "draft" ? <Spinner /> : <Icon name="pencil" className="h-4 w-4" />}
              {status === "published" ? "Unpublish to draft" : "Save as draft"}
            </button>
            <Link
              href="/dashboard/articles"
              className="block rounded-xl px-4 py-2 text-center text-xs font-semibold text-ink-muted transition hover:text-ink"
            >
              Cancel
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Live preview</p>
            <Icon name="eye" className="h-3.5 w-3.5 text-ink-muted" />
          </div>
          <div className="p-4">
            <div className="overflow-hidden rounded-lg bg-paper-2">
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="" className="aspect-[16/10] w-full object-cover" />
              ) : (
                <div className="grid aspect-[16/10] place-items-center text-[11px] text-ink-muted">No image</div>
              )}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <span
                className="rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em]"
                style={{
                  backgroundColor: `${category?.accent ?? "#d9482a"}18`,
                  color: category?.accent ?? "#d9482a",
                }}
              >
                {category?.name ?? "Unfiled"}
              </span>
              <span className="text-[10px] text-ink-muted">{minutes} min read</span>
            </div>
            <h3 className="font-display mt-2 line-clamp-3 text-base leading-snug text-ink">
              {title || "Your headline appears here"}
            </h3>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ink-muted">
              {excerpt || "The standfirst shows up in cards across the site."}
            </p>
            <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
              {initial?.authorName ?? authorName}
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
