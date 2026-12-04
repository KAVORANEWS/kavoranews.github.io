import { redirect } from "next/navigation";
import { BookmarkList, type SavedStory } from "@/components/dashboard/bookmark-list";
import { SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listBookmarks } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Reading list" };

export default async function BookmarksPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/bookmarks");
  const saved = await listBookmarks(user.id);

  const items: SavedStory[] = saved.map((story) => ({
    id: story.id,
    bookmarkId: story.bookmarkId,
    title: story.title,
    slug: story.slug,
    excerpt: story.excerpt,
    imageUrl: story.imageUrl,
    categoryName: story.categoryName,
    categoryAccent: story.categoryAccent,
    authorName: story.authorName,
    readMinutes: story.readMinutes,
    publishedAt: story.publishedAt ? story.publishedAt.toISOString() : null,
  }));

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>For later</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Reading list</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {items.length} saved {items.length === 1 ? "story" : "stories"} — synced to your account across devices.
        </p>
      </div>
      <BookmarkList initialItems={items} />
    </div>
  );
}
