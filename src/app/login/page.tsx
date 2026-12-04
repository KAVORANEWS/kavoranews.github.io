import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");
  const { next } = await searchParams;

  return (
    <AuthShell
      side="login"
      title="Welcome back to the desk"
      subtitle="Sign in to file stories, manage sections and moderate the conversation."
    >
      <AuthForm mode="login" next={next} />
    </AuthShell>
  );
}
