import Link from "next/link";
import { redirect } from "next/navigation";
import { PasswordForm, ProfileForm, SignOutButton } from "@/components/dashboard/settings-forms";
import { Icon } from "@/components/icons";
import { Avatar, SectionLabel } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { dashboardStats } from "@/lib/queries";
import { formatDate, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard/settings");
  const stats = await dashboardStats(user.id);

  return (
    <div className="space-y-5">
      <div>
        <SectionLabel>Account</SectionLabel>
        <h2 className="font-display mt-1.5 text-3xl text-ink">Settings</h2>
        <p className="mt-1 text-sm text-ink-soft">Manage your byline, security and how you read KavoraNews.</p>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={user.name} className="h-14 w-14 text-base" />
          <div className="min-w-0">
            <p className="font-display text-xl text-ink">{user.name}</p>
            <p className="text-xs text-ink-soft">
              {user.jobTitle} · <span className="capitalize">{user.role}</span>
            </p>
            <p className="text-[11px] text-ink-muted">
              {user.email} · joined {formatDate(user.createdAt)}
            </p>
          </div>
          <div className="ml-auto flex gap-4 text-center">
            <div>
              <p className="font-display text-xl text-ink">{formatNumber(stats.published)}</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Live stories</p>
            </div>
            <div>
              <p className="font-display text-xl text-ink">{formatNumber(stats.savedCount)}</p>
              <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-ink-muted">Saved</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <ProfileForm
          initial={{ name: user.name, jobTitle: user.jobTitle, bio: user.bio, email: user.email }}
        />
        <div className="space-y-5">
          <PasswordForm />
          <div className="rounded-2xl border border-line bg-surface p-5 shadow-card">
            <h3 className="font-display text-xl text-ink">Get the app</h3>
            <p className="mt-0.5 text-xs text-ink-muted">KavoraNews installs on Android and Windows.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-line bg-paper px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">Android</p>
                <p className="mt-0.5 text-xs font-semibold text-ink">Chrome → Install app</p>
              </div>
              <div className="rounded-xl border border-line bg-paper px-3 py-2.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">Windows</p>
                <p className="mt-0.5 text-xs font-semibold text-ink">Edge → Install app</p>
              </div>
            </div>
            <Link
              href="/install"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              Open installation guide <Icon name="arrowUpRight" className="h-3 w-3" />
            </Link>
          </div>
          <div className="rounded-2xl border border-accent/25 bg-accent-soft/50 p-5">
            <h3 className="font-display text-lg text-ink">Session</h3>
            <p className="mt-0.5 text-xs text-ink-soft">
              Signing out ends this browser session. Your stories and reading list are saved.
            </p>
            <div className="mt-3">
              <SignOutButton />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
