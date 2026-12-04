"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { Spinner } from "@/components/ui";
import { useToast } from "@/components/toast";

export function ProfileForm({
  initial,
}: {
  initial: { name: string; jobTitle: string; bio: string; email: string };
}) {
  const [name, setName] = useState(initial.name);
  const [jobTitle, setJobTitle] = useState(initial.jobTitle);
  const [bio, setBio] = useState(initial.bio);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, jobTitle, bio }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not save your profile.");
      toast.push("Profile updated.");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save your profile.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h3 className="font-display text-xl text-ink">Your byline</h3>
      <p className="mt-0.5 text-xs text-ink-muted">This is how you appear on stories you publish.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Full name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Role / title</span>
          <input
            value={jobTitle}
            onChange={(event) => setJobTitle(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
          />
        </label>
      </div>

      <label className="mt-3 block">
        <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Short bio</span>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          rows={3}
          className="mt-1.5 w-full resize-y rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm leading-relaxed outline-none transition focus:border-ink"
        />
      </label>

      <div className="mt-3 rounded-xl border border-line bg-paper px-3.5 py-2.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-muted">Email (read-only)</p>
        <p className="text-sm text-ink-soft">{initial.email}</p>
      </div>

      {error ? <p className="mt-3 text-xs font-medium text-accent">{error}</p> : null}

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-semibold text-paper transition hover:bg-accent disabled:opacity-60"
        >
          {loading ? <Spinner /> : <Icon name="check" className="h-3.5 w-3.5" />} Save profile
        </button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toast = useToast();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (newPassword !== confirm) {
      setError("The new passwords do not match.");
      return;
    }
    if (newPassword.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "password", currentPassword, newPassword }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not change your password.");
      toast.push("Password changed.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirm("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not change your password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-2xl border border-line bg-surface p-5 shadow-card">
      <h3 className="font-display text-xl text-ink">Password</h3>
      <p className="mt-0.5 text-xs text-ink-muted">Use a long, unique password for the newsroom account.</p>

      <div className="mt-4 space-y-3">
        <label className="block">
          <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Current password</span>
          <input
            type="password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
            autoComplete="current-password"
            className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">New password</span>
            <input
              type="password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
            />
          </label>
          <label className="block">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-muted">Confirm</span>
            <input
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-xl border border-line-strong bg-paper px-3.5 py-2.5 text-sm outline-none transition focus:border-ink"
            />
          </label>
        </div>
      </div>

      {error ? <p className="mt-3 text-xs font-medium text-accent">{error}</p> : null}

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-ink disabled:opacity-60"
        >
          {loading ? <Spinner /> : <Icon name="lock" className="h-3.5 w-3.5" />} Update password
        </button>
      </div>
    </form>
  );
}

export function SignOutButton() {
  const router = useRouter();
  const toast = useToast();
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    toast.push("Signed out of the newsroom.");
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-accent-dark disabled:opacity-60"
    >
      {loading ? <Spinner /> : <Icon name="logout" className="h-3.5 w-3.5" />} Sign out
    </button>
  );
}
