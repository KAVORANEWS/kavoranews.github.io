import { redirect } from "next/navigation";
import { CategoryManager, type ManagedCategory } from "@/components/dashboard/category-manager";
import { SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sections" };

export default async function CategoriesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/categories");
  const categories = await listCategories();

  const mapped: ManagedCategory[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    accent: category.accent,
    articleCount: category.articleCount,
    publishedCount: category.publishedCount,
    views: category.views,
  }));

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Structure</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Sections</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Create the desks that organise coverage. Every section gets its own front page and accent colour.
        </p>
      </div>
      <CategoryManager initialCategories={mapped} />
    </div>
  );
}
