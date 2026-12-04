import Link from "next/link";
import { redirect } from "next/navigation";
import { ArticleManager, type ManagedArticle } from "@/components/dashboard/article-manager";
import { Icon } from "@/components/icons";
import { SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listArticles } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Stories" };

export default async function ArticlesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/articles");

  const articles = await listArticles({ limit: 100 });
  const mapped: ManagedArticle[] = articles.map((article) => ({
    id: article.id,
    title: article.title,
    slug: article.slug,
    status: article.status,
    categoryName: article.categoryName,
    authorName: article.authorName,
    imageUrl: article.imageUrl,
    views: article.views,
    featured: article.featured,
    updatedAt: article.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel>Editorial</SectionLabel>
          <h2 className="font-display mt-1.5 text-3xl text-ink">Story desk</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Every filing across the newsroom — publish, unpublish or revise without leaving this page.
          </p>
        </div>
        <Link
          href="/dashboard/articles/new"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent"
        >
          <Icon name="plus" className="h-3.5 w-3.5" /> File a new story
        </Link>
      </div>

      <ArticleManager initialArticles={mapped} />
    </div>
  );
}
