import type { ReactNode } from "react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { getCurrentUser } from "@/lib/auth";
import { listCategories } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  const categories = await listCategories().catch(() => []);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader
        user={user ? { name: user.name } : null}
        categories={categories.map((category) => ({ name: category.name, slug: category.slug }))}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={categories.map((category) => ({ name: category.name, slug: category.slug }))} />
    </div>
  );
}
