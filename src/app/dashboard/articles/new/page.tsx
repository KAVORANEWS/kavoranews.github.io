import Link from "next/link";
import { redirect } from "next/navigation";
import { ArticleForm } from "@/components/dashboard/article-form";
import { Icon } from "@/components/icons";
import { SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "New story" };

export default async function NewArticlePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/articles/new");
  const categories = await listCategories();

  return (
    <div className="space-y-5">
      <div>
        <Link href="/dashboard/articles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink">
          <Icon name="arrowRight" className="h-3.5 w-3.5 rotate-180" /> Back to story desk
        </Link>
        <SectionLabel className="mt-3">New filing</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">File a story</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Draft it, preview it, then publish when the desk is confident. Everything is saved to PostgreSQL.
        </p>
      </div>

      <ArticleForm
        mode="create"
        categories={categories.map((category) => ({ id: category.id, name: category.name, accent: category.accent }))}
        authorName={user.name}
      />
    </div>
  );
}
