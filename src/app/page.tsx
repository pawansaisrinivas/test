import { redirect } from "next/navigation";
import { ArrowRight, FolderKanban, ShieldCheck, Sparkles, Users2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { Badge, ButtonLink, Card, EmptyState } from "@/components/ui";

const features = [
  {
    icon: FolderKanban,
    title: "Project control",
    text: "Create projects, organize workstreams, and keep every team moving with clear ownership.",
  },
  {
    icon: Users2,
    title: "Team access",
    text: "Admins manage membership while members focus on the tasks assigned to them.",
  },
  {
    icon: ShieldCheck,
    title: "Role-based security",
    text: "Protected sessions, guarded APIs, and permission checks that keep the workflow clean.",
  },
];

export default async function HomePage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.28),_transparent_36%),radial-gradient(circle_at_top_right,_rgba(99,102,241,0.18),_transparent_28%),linear-gradient(180deg,_#f8fbff_0%,_#eef4fb_46%,_#f8fafc_100%)]" />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <section className="relative overflow-hidden rounded-[36px] border border-white/70 bg-white/80 p-8 shadow-[0_32px_120px_rgba(15,23,42,0.12)] backdrop-blur xl:p-12">
          <div className="absolute right-0 top-0 h-72 w-72 -translate-y-20 translate-x-20 rounded-full bg-sky-200/40 blur-3xl" />
          <div className="absolute bottom-0 left-0 h-72 w-72 -translate-x-24 translate-y-24 rounded-full bg-indigo-200/35 blur-3xl" />

          <div className="relative grid gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
            <div className="space-y-8">
              <div className="flex flex-wrap items-center gap-3">
                <Badge tone="sky">Railway-ready deployment</Badge>
                <Badge tone="emerald">REST APIs</Badge>
                <Badge tone="violet">Admin / Member access</Badge>
              </div>

              <div className="space-y-5">
                <p className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm">
                  <Sparkles className="h-4 w-4 text-sky-500" />
                  Team Task Manager
                </p>
                <h1 className="max-w-3xl text-5xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
                  Ship projects with a calm, high-signal workspace.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                  A polished full-stack task manager with secure sessions, project team control, task assignment,
                  overdue tracking, and a dashboard designed for fast execution.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/signup">
                  Create account <ArrowRight className="h-4 w-4" />
                </ButtonLink>
                <ButtonLink href="/login" variant="secondary">
                  Sign in
                </ButtonLink>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <Card className="p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Security</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">HTTP only</p>
                  <p className="mt-1 text-sm text-slate-600">Signed sessions and guarded routes.</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Workflow</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">Projects</p>
                  <p className="mt-1 text-sm text-slate-600">Break work into shared team spaces.</p>
                </Card>
                <Card className="p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Visibility</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">Overdue</p>
                  <p className="mt-1 text-sm text-slate-600">Keep lagging work at the top.</p>
                </Card>
              </div>
            </div>

            <div className="relative">
              <Card className="space-y-5 border-slate-200/70 bg-slate-950 p-5 text-white shadow-[0_26px_100px_rgba(15,23,42,0.3)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Live snapshot</p>
                    <h2 className="mt-2 text-2xl font-semibold">Delivery pulse</h2>
                  </div>
                  <Badge tone="success">87% on track</Badge>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                    <p className="text-sm text-slate-300">Active projects</p>
                    <p className="mt-2 text-3xl font-semibold">12</p>
                  </div>
                  <div className="rounded-3xl bg-white/10 p-4 backdrop-blur">
                    <p className="text-sm text-slate-300">Open tasks</p>
                    <p className="mt-2 text-3xl font-semibold">48</p>
                  </div>
                </div>

                <div className="space-y-3 rounded-3xl bg-white/10 p-4 backdrop-blur">
                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>Launch revamp</span>
                    <span>72%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/15">
                    <div className="h-2 w-[72%] rounded-full bg-gradient-to-r from-sky-300 to-emerald-300" />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {[
                      ["Todo", "13"],
                      ["In progress", "19"],
                      ["Done", "16"],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl bg-white/10 px-3 py-2 text-center">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{label}</p>
                        <p className="mt-1 text-lg font-semibold">{value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title} className="p-6">
              <feature.icon className="h-8 w-8 text-slate-950" />
              <h3 className="mt-4 text-xl font-semibold text-slate-950">{feature.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{feature.text}</p>
            </Card>
          ))}
        </section>

        <section className="mt-8 grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
          <EmptyState
            title="Everything starts with one signed-in team"
            description="The first person to register becomes the admin, then you can invite members, create tasks, and track progress from the dashboard."
            action={
              <div className="flex flex-wrap gap-3">
                <ButtonLink href="/signup">Get started</ButtonLink>
                <ButtonLink href="/login" variant="secondary">
                  I already have an account
                </ButtonLink>
              </div>
            }
          />

          <Card className="grid gap-4 p-6 sm:grid-cols-2">
            {[
              ["Validation", "Project, task, and member input are checked with Zod schemas."],
              ["Access control", "Admins manage everything; members work inside the projects they can access."],
              ["Dashboard", "Counts, overdue tasks, recent work, and project progress in one view."],
              ["Deployment", "Configured to run on Railway with a local SQLite database file."],
            ].map(([title, text]) => (
              <div key={title} className="rounded-3xl border border-slate-200/80 bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-950">{title}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
              </div>
            ))}
          </Card>
        </section>
      </div>
    </main>
  );
}
