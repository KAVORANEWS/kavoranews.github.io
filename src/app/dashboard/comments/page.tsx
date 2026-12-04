import { redirect } from "next/navigation";
import { CommentManager, type ManagedComment } from "@/components/dashboard/comment-manager";
import { SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { listComments } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Comments" };

export default async function CommentsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/comments");
  const comments = await listComments();

  const mapped: ManagedComment[] = comments.map((comment) => ({
    id: comment.id,
    articleTitle: comment.articleTitle,
    articleSlug: comment.articleSlug,
    authorName: comment.authorName,
    body: comment.body,
    status: comment.status,
    createdAt: comment.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Community</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Comments desk</h2>
        <p className="mt-1 text-sm text-ink-soft">
          Reader comments arrive unapproved. Approve the good ones, flag spam, delete the rest.
        </p>
      </div>
      <CommentManager initialComments={mapped} />
    </div>
  );
}
