import { redirect } from "next/navigation";
import { LogIn } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { AlertBanner, Badge, Button, ButtonLink, Card, Input } from "@/components/ui";

export default async function LoginPage({ searchParams }: { searchParams?: Promise<{ error?: string; success?: string }> }) {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = (await searchParams) ?? {};

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(14,165,233,0.16),_transparent_30%),linear-gradient(180deg,_#f8fafc,_#eef4fb_72%,_#f8fafc)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <Card className="flex flex-col justify-between gap-8 bg-slate-950 p-8 text-white shadow-[0_28px_120px_rgba(15,23,42,0.28)]">
            <div className="space-y-4">
              <Badge tone="sky">Secure sign-in</Badge>
              <h1 className="text-4xl font-semibold tracking-tight">Welcome back.</h1>
              <p className="max-w-md text-sm leading-7 text-slate-300">
                Pick up your project board, review overdue work, and keep the team moving.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-slate-300">Admins</p>
                <p className="mt-2 text-2xl font-semibold">Full control</p>
              </div>
              <div className="rounded-3xl bg-white/10 p-4">
                <p className="text-sm text-slate-300">Members</p>
                <p className="mt-2 text-2xl font-semibold">Focus on assigned work</p>
              </div>
            </div>
          </Card>

          <Card className="p-8">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.26em] text-slate-500">Sign in</p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">Access your workspace</h2>
              <p className="text-sm leading-6 text-slate-600">Use the email and password you created for your team.</p>
            </div>

            {resolvedSearchParams.error ? <div className="mt-6"><AlertBanner tone="danger">{resolvedSearchParams.error}</AlertBanner></div> : null}
            {resolvedSearchParams.success ? <div className="mt-6"><AlertBanner tone="success">{resolvedSearchParams.success}</AlertBanner></div> : null}

            <form action="/api/auth/login" method="post" className="mt-6 space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <Input type="email" name="email" required placeholder="you@company.com" />
              </label>
              <label className="block space-y-2">
                <span className="text-sm font-medium text-slate-700">Password</span>
                <Input type="password" name="password" required placeholder="••••••••" />
              </label>

              <Button type="submit" className="w-full">
                <LogIn className="h-4 w-4" /> Sign in
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              Don&apos;t have an account?{" "}
              <ButtonLink href="/signup" variant="ghost" className="px-0 py-0 align-baseline text-sm font-semibold">
                Create one now
              </ButtonLink>
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}