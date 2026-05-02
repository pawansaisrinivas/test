import type { ReactNode } from "react";
import Link from "next/link";
import type { AppUser } from "@/lib/auth";
import { Badge, ButtonLink } from "./ui";

export function AppShell({
  user,
  title,
  description,
  actions,
  children,
}: {
  user: AppUser;
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-white/60 bg-white/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-950 text-white shadow-lg shadow-slate-950/20">
              <span className="text-lg font-semibold">T</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-950">Team Task Manager</p>
              <p className="text-xs text-slate-500">Projects, tasks, and progress in one place</p>
            </div>
          </div>

          <nav className="hidden items-center gap-3 md:flex">
            <Link href="/dashboard" className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Dashboard
            </Link>
            <Link href="/dashboard#projects" className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Projects
            </Link>
            <Badge tone={user.role === "ADMIN" ? "violet" : "emerald"}>{user.role}</Badge>
          </nav>

          <ButtonLink href="/api/auth/logout" variant="secondary">
            Sign out
          </ButtonLink>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8 rounded-[32px] border border-white/70 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.18),_transparent_38%),linear-gradient(135deg,_rgba(255,255,255,0.94),_rgba(248,250,252,0.9))] p-6 shadow-[0_28px_90px_rgba(15,23,42,0.08)] backdrop-blur xl:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="sky">Signed in as {user.name}</Badge>
                <Badge tone="slate">{user.email}</Badge>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
              {description ? <p className="max-w-2xl text-sm leading-7 text-slate-600">{description}</p> : null}
            </div>
            {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
          </div>
        </section>

        {children}
      </main>
    </div>
  );
}