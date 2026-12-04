import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArticleForm } from "@/components/dashboard/article-form";
import { Icon } from "@/components/icons";
import { SectionLabel, StatusPill } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getArticleById, listCategories } from "@/lib/queries";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit story" };

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/articles");
  const { id } = await params;
  const articleId = Number.parseInt(id, 10);
  if (!Number.isFinite(articleId)) notFound();

  const [article, categories] = await Promise.all([getArticleById(articleId), listCategories()]);
  if (!article) notFound();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/dashboard/articles" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted transition hover:text-ink">
            <Icon name="arrowRight" className="h-3.5 w-3.5 rotate-180" /> Back to story desk
          </Link>
          <SectionLabel className="mt-3">Editing</SectionLabel>
          <h2 className="font-display mt-1.5 line-clamp-1 text-3xl text-ink">{article.title}</h2>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <span>{article.authorName}</span>
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span>{formatNumber(article.views)} reads</span>
            <span className="h-1 w-1 rounded-full bg-line-strong" />
            <span>{article.categoryName ?? "Unfiled"}</span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusPill status={article.status} />
          <Link
            href={`/article/${article.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink"
          >
            <Icon name="eye" className="h-3.5 w-3.5" /> Preview
          </Link>
        </div>
      </div>

      <ArticleForm
        mode="edit"
        categories={categories.map((category) => ({ id: category.id, name: category.name, accent: category.accent }))}
        authorName={user.name}
        initial={{
          id: article.id,
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
          categoryId: article.categoryId,
          imageUrl: article.imageUrl,
          status: article.status,
          featured: article.featured,
          tags: article.tags,
          authorName: article.authorName,
          slug: article.slug,
          views: article.views,
        }}
      />
    </div>
  );
}
