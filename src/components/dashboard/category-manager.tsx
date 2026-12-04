"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icons";
import { EmptyState, Spinner } from "@/components/ui";
import { useToast } from "@/components/toast";
import { cn, formatNumber } from "@/lib/format";

export type ManagedCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  accent: string;
  articleCount: number;
  publishedCount: number;
  views: number;
};

const SWATCHES = ["#B23A48", "#1F7A5C", "#2F5FA8", "#C9761B", "#7A4BA8", "#217A82", "#D9482A", "#11161F"];

const blank = { name: "", description: "", accent: SWATCHES[0] };

export function CategoryManager({ initialCategories }: { initialCategories: ManagedCategory[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [editor, setEditor] = useState<{ mode: "create" | "edit"; category?: ManagedCategory } | null>(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ManagedCategory | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function openCreate() {
    setForm(blank);
    setError(null);
    setEditor({ mode: "create" });
  }

  function openEdit(category: ManagedCategory) {
    setForm({ name: category.name, description: category.description, accent: category.accent });
    setError(null);
    setEditor({ mode: "edit", category });
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (form.name.trim().length < 3) {
      setError("Section names need at least 3 characters.");
      return;
    }
    setSaving(true);
    const editing = editor?.mode === "edit" ? editor.category : null;

    // Optimistic update
    const optimisticId = editing?.id ?? -Date.now();
    const optimistic: ManagedCategory = {
      id: optimisticId,
      name: form.name.trim(),
      slug: editing?.slug ?? form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      description: form.description.trim(),
      accent: form.accent,
      articleCount: editing?.articleCount ?? 0,
      publishedCount: editing?.publishedCount ?? 0,
      views: editing?.views ?? 0,
    };
    setCategories((current) =>
      editing ? current.map((item) => (item.id === editing.id ? optimistic : item)) : [...current, optimistic],
    );
    setEditor(null);

    try {
      const response = await fetch(editing ? `/api/categories/${editing.id}` : "/api/categories", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { category?: { id: number; slug: string }; error?: string };
      if (!response.ok || !data.category) throw new Error(data.error ?? "Could not save the section.");
      setCategories((current) =>
        current.map((item) =>
          item.id === optimisticId ? { ...item, id: data.category?.id ?? item.id, slug: data.category?.slug ?? item.slug } : item,
        ),
      );
      toast.push(editing ? "Section updated." : "New section created.");
      router.refresh();
    } catch (caught) {
      setCategories((current) =>
        editing ? current.map((item) => (item.id === editing.id ? editing : item)) : current.filter((item) => item.id !== optimisticId),
      );
      toast.push(caught instanceof Error ? caught.message : "Could not save the section.", "error");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    setCategories((current) => current.filter((item) => item.id !== target.id));
    startTransition(async () => {
      try {
        const response = await fetch(`/api/categories/${target.id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("failed");
        toast.push(`“${target.name}” removed. Its stories are now unfiled.`);
        router.refresh();
      } catch {
        setCategories((current) => [...current, target].sort((a, b) => a.name.localeCompare(b.name)));
        toast.push("Could not delete that section.", "error");
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {categories.length} {categories.length === 1 ? "section" : "sections"} · structure the front page
        </p>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> New section
        </button>
      </div>

      {categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className={cn(
                "group relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift",
                pending && "opacity-90",
              )}
            >
              <div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: category.accent }} />
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span
                    className="grid h-9 w-9 place-items-center rounded-xl text-xs font-bold text-white"
                    style={{ backgroundColor: category.accent }}
                  >
                    {category.name.slice(0, 2).toUpperCase()}
                  </span>
                  <div>
                    <h3 className="font-display text-lg leading-tight text-ink">{category.name}</h3>
                    <p className="font-mono text-[10px] text-ink-muted">/{category.slug}</p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                  <button
                    type="button"
                    onClick={() => openEdit(category)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-ink hover:text-ink"
                    aria-label={`Edit ${category.name}`}
                  >
                    <Icon name="pencil" className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(category)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-line text-ink-muted transition hover:border-accent hover:text-accent"
                    aria-label={`Delete ${category.name}`}
                  >
                    <Icon name="trash" className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-ink-soft">
                {category.description || "No description yet — add one so readers know what to expect."}
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-line pt-3 text-center">
                <div>
                  <p className="font-display text-base text-ink">{category.articleCount}</p>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Stories</p>
                </div>
                <div>
                  <p className="font-display text-base text-ink">{category.publishedCount}</p>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Live</p>
                </div>
                <div>
                  <p className="font-display text-base text-ink">{formatNumber(category.views)}</p>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Reads</p>
                </div>
              </div>
              <Link
                href={`/category/${category.slug}`}
                className="mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-paper-2 py-2 text-[11px] font-semibold text-ink-soft transition hover:bg-ink hover:text-paper"
              >
                View section <Icon name="arrowUpRight" className="h-3 w-3" />
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="folder"
          title="No sections yet"
          description="Sections organise the front page. Create your first one — politics, business, tech or anything you cover."
        />
      )}

      {editor ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={save}
            className="w-full max-w-md rounded-2xl border border-line bg-surface p-5 shadow-lift animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl text-ink">
                {editor.mode === "create" ? "Create a section" : `Edit ${editor.category?.name}`}
              </h3>
              <button type="button" onClick={() => setEditor(null)} aria-label="Close" className="text-ink-muted hover:text-ink">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </div>

            <label className="mt-4 block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Name</span>
              <input
                value={form.name}
                onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                placeholder="Environment"
                className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
              />
            </label>

            <label className="mt-3 block">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Description</span>
              <textarea
                value={form.description}
                onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                rows={2}
                placeholder="What readers will find in this section."
                className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
              />
            </label>

            <div className="mt-3">
              <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Accent</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {SWATCHES.map((swatch) => (
                  <button
                    key={swatch}
                    type="button"
                    onClick={() => setForm((current) => ({ ...current, accent: swatch }))}
                    className={cn(
                      "h-7 w-7 rounded-full border-2 transition",
                      form.accent === swatch ? "border-ink scale-110" : "border-transparent",
                    )}
                    style={{ backgroundColor: swatch }}
                    aria-label={`Use ${swatch}`}
                  />
                ))}
                <input
                  type="color"
                  value={form.accent}
                  onChange={(event) => setForm((current) => ({ ...current, accent: event.target.value }))}
                  className="h-7 w-9 cursor-pointer rounded border border-line-strong bg-paper"
                  aria-label="Custom colour"
                />
              </div>
            </div>

            {error ? <p className="mt-3 text-xs font-medium text-accent">{error}</p> : null}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink-soft transition hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-paper transition hover:bg-accent disabled:opacity-70"
              >
                {saving ? <Spinner /> : <Icon name="check" className="h-3.5 w-3.5" />}
                {editor.mode === "create" ? "Create section" : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {deleteTarget ? (
        <div className="fixed inset-0 z-[70] grid place-items-center bg-ink/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-line bg-surface p-5 shadow-lift animate-fade-up">
            <h3 className="font-display text-xl text-ink">Delete “{deleteTarget.name}”?</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {deleteTarget.articleCount} {deleteTarget.articleCount === 1 ? "story" : "stories"} will be kept but moved
              to “Unfiled”. This cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-full border border-line-strong px-4 py-2 text-xs font-semibold text-ink-soft hover:border-ink hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-full bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-dark"
              >
                Delete section
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
