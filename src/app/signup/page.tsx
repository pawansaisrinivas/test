import { redirect } from "next/navigation";
import { UserPlus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AlertBanner, Badge, Button, ButtonLink, Card, Input } from "@/components/ui";

export default async function SignupPage({ searchParams }: { searchParams?: Promise<{ error?: string; success?: string }> }) {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = (await searchParams) ?? {};

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(99,102,241,0.16),_transparent_28%),linear-gradient(180deg,_#f8fafc,_#eef4fb_72%,_#f8fafc)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[0.98fr_1.02fr]">
          <Card className="flex flex-col justify-between gap-8 bg-slate-950 p-8 text-white shadow-[0_28px_120px_rgba(15,23,42,0.28)]">
            <div className="space-y-4">
              <Badge tone="violet">First account becomes admin</Badge>
              <h1 className="text-4xl font-semibold tracking-tight">Create your team workspace.</h1>
              <p className="max-w-md text-sm leading-7 text-slate-300">
                The first registered user is promoted to admin so you can start managing projects immediately.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-slate-300">Projects</p>
                <p className="mt-2 text-2xl font-semibold">Create and organize work</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-slate-300">Tasks</p>
                <p className="mt-2 text-2xl font-semibold">Assign and track progress</p>
              </div>
            </div>
          </Card>

          <Card className="p-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-500">Sign up</p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">Get the workspace running</h2>
              <p className="text-sm leading-6 text-slate-600">Enter your details and the app will create your account securely.</p>
            </div>

            {resolvedSearchParams.error ? <div className="mt-6"><AlertBanner tone="danger">{resolvedSearchParams.error}</AlertBanner></div> : null}
            {resolvedSearchParams.success ? <div className="mt-6"><AlertBanner tone="success">{resolvedSearchParams.success}</AlertBanner></div> : null}

            <form action="/api/auth/signup" method="post" className="mt-6 space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Full name</span>
                <Input type="text" name="name" required placeholder="Avery Carter" />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <Input type="email" name="email" required placeholder="you@company.com" />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <Input type="password" name="password" required minLength={8} placeholder="Create a strong password" />
              </label>

              <Button type="submit" className="w-full">
                <UserPlus className="h-4 w-4" /> Create account
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already have a workspace?{" "}
              <ButtonLink href="/login" variant="ghost" className="px-0 py-0 align-baseline text-sm font-semibold">
                Sign in
              </ButtonLink>
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}