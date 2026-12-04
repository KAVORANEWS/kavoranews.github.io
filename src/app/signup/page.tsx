import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { AuthShell } from "@/components/auth-shell";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create an account" };

export default async function SignupPage() {
  const user = await getCurrentUser();
  if (user) redirect("/dashboard");

  return (
    <AuthShell
      side="signup"
      title="Get your byline in the system"
      subtitle="Create a newsroom account to publish reporting and curate your reading list."
    >
      <AuthForm mode="signup" />
    </AuthShell>
  );
}
