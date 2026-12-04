import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard/shell";
import { getCurrentUser } from "@/lib/auth";
import { dashboardStats } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Newsroom dashboard" };

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const stats = await dashboardStats(user.id).catch(() => ({
    pendingComments: 0,
    drafts: 0,
    savedCount: 0,
  }));

  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, jobTitle: user.jobTitle, role: user.role }}
      pendingComments={stats.pendingComments}
      drafts={stats.drafts}
      saved={stats.savedCount}
    >
      {children}
    </DashboardShell>
  );
}
