import { redirect } from "next/navigation";
import { ArrowRight, CalendarClock, FolderPlus, Plus, Sparkles, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { AlertBanner, Badge, Button, ButtonLink, Card, EmptyState, Input, ProgressBar, SectionHeader, Select, StatCard, Textarea, type BadgeTone } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardData } from "@/lib/dashboard";

function formatDate(value?: Date | null) {
  if (!value) {
    return "No due date";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

function badgeTone(value: string): BadgeTone {
  switch (value) {
    case "DONE":
      return "success";
    case "IN_PROGRESS":
      return "sky";
    case "REVIEW":
      return "warning";
    case "URGENT":
      return "danger";
    case "HIGH":
      return "warning";
    case "MEDIUM":
      return "slate";
    default:
      return "neutral";
  }
}

export default async function DashboardPage({ searchParams }: { searchParams?: Promise<{ error?: string; success?: string }> }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const data = await getDashboardData(user);
  const resolvedSearchParams = (await searchParams) ?? {};

  return (
    <AppShell
      user={user}
      title="Dashboard"
      description="Track projects, watch for overdue work, and keep everything moving from a single command center."
      actions={
        <>
          <ButtonLink href="#create-project" variant="secondary">
            <FolderPlus className="h-4 w-4" /> New project
          </ButtonLink>
          <ButtonLink href="#projects">
            <Sparkles className="h-4 w-4" /> View projects
          </ButtonLink>
        </>
      }
    >
      <div className="space-y-6">
        {resolvedSearchParams.error ? <AlertBanner tone="danger">{resolvedSearchParams.error}</AlertBanner> : null}
        {resolvedSearchParams.success ? <AlertBanner tone="success">{resolvedSearchParams.success}</AlertBanner> : null}

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Projects" value={data.stats.totalProjects} detail="Accessible projects across your workspace" accent="sky" />
          <StatCard label="Tasks" value={data.stats.totalTasks} detail="All tracked tasks across visible projects" accent="violet" />
          <StatCard label="Completed" value={data.stats.completedTasks} detail="Finished work this cycle" accent="emerald" />
          <StatCard label="Overdue" value={data.stats.overdueTasks} detail="Needs attention right now" accent="rose" />
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]" id="create-project">
          <Card className="p-6">
            <SectionHeader
              eyebrow="Create project"
              title="Start a new team workspace"
              description="Name the project, add a concise description, and choose a color to make it easier to scan in the dashboard."
            />
            <form action="/api/projects" method="post" className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 sm:col-span-2">
                <span className="text-sm font-medium text-slate-700">Project name</span>
                <Input type="text" name="name" required placeholder="Marketing launch" />
              </label>
              <label className="space-y-2 sm:col-span-2">
                <span className="text-sm font-medium text-slate-700">Description</span>
                <Textarea name="description" placeholder="Describe the project objective, scope, or deliverable." />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Color</span>
                <Select name="color" defaultValue="sky">
                  <option value="sky">Sky</option>
                  <option value="violet">Violet</option>
                  <option value="amber">Amber</option>
                  <option value="emerald">Emerald</option>
                  <option value="rose">Rose</option>
                  <option value="slate">Slate</option>
                </Select>
              </label>
              <div className="flex items-end justify-end sm:col-span-1">
                <Button type="submit" className="w-full sm:w-auto">
                  <Plus className="h-4 w-4" /> Create project
                </Button>
              </div>
            </form>
          </Card>

          <Card className="p-6">
            <SectionHeader
              eyebrow="Weekly signal"
              title="Your work is trending in the right direction"
              description="Use the stats to spot bottlenecks before they become blockers."
            />

            <div className="mt-6 space-y-4">
              <div className="rounded-3xl bg-slate-950 p-5 text-white">
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Overall completion</span>
                  <span>{data.stats.totalTasks ? Math.round((data.stats.completedTasks / data.stats.totalTasks) * 100) : 0}%</span>
                </div>
                <div className="mt-4">
                  <ProgressBar value={data.stats.totalTasks ? (data.stats.completedTasks / data.stats.totalTasks) * 100 : 0} />
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Assigned</p>
                    <p className="mt-1 text-xl font-semibold">{data.stats.assignedTasks}</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Open</p>
                    <p className="mt-1 text-xl font-semibold">{data.stats.totalTasks - data.stats.completedTasks}</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xs uppercase tracking-[0.18em] text-slate-400">Overdue</p>
                    <p className="mt-1 text-xl font-semibold">{data.stats.overdueTasks}</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Users className="h-4 w-4" /> Team access</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">Admins can add members to projects, and members can work within the spaces they are invited to.</p>
                </div>
                <div className="rounded-3xl border border-slate-200/80 bg-slate-50 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarClock className="h-4 w-4" /> Deadlines</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">Overdue tasks stay visible so priority work never drops out of sight.</p>
                </div>
              </div>
            </div>
          </Card>
        </section>

        <section className="space-y-4" id="projects">
          <SectionHeader
            eyebrow="Projects"
            title="Active project boards"
            description="Each board shows live progress, recent tasks, and quick access into the detailed project page."
          />

          {data.projects.length ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {data.projects.map((project) => {
                const progress = project.taskCount ? Math.round((project.doneCount / project.taskCount) * 100) : 0;

                return (
                  <Card key={project.id} className="space-y-5 p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={project.color as BadgeTone}>{project.color}</Badge>
                          <Badge tone="slate">{project.memberCount} members</Badge>
                        </div>
                        <h3 className="text-2xl font-semibold tracking-tight text-slate-950">{project.name}</h3>
                        <p className="max-w-xl text-sm leading-6 text-slate-600">{project.description || "No description added yet."}</p>
                      </div>
                      <ButtonLink href={`/projects/${project.id}`} variant="secondary">
                        Open <ArrowRight className="h-4 w-4" />
                      </ButtonLink>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <ProgressBar value={progress} />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Tasks</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">{project.taskCount}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Done</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-950">{project.doneCount}</p>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Updated</p>
                        <p className="mt-2 text-sm font-semibold text-slate-950">{formatDate(project.updatedAt)}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <p className="text-sm font-semibold text-slate-700">Recent tasks</p>
                      {project.latestTasks.length ? (
                        <div className="space-y-2">
                          {project.latestTasks.map((task) => (
                            <div key={task.id} className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                              <div>
                                <p className="font-medium text-slate-950">{task.title}</p>
                                <p className="text-xs text-slate-500">{task.assigneeName ? `Assigned to ${task.assigneeName}` : "Unassigned"}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge tone={badgeTone(task.status)}>{task.status.replace("_", " ")}</Badge>
                                <Badge tone={badgeTone(task.priority)}>{task.priority}</Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">No tasks yet. Open the project to add the first one.</p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <EmptyState
              title="No projects yet"
              description="Create the first project to start tracking work and inviting your team."
              action={<ButtonLink href="#create-project">Create a project</ButtonLink>}
            />
          )}
        </section>

        <section className="space-y-4">
          <SectionHeader
            eyebrow="Recent activity"
            title="Tasks that need attention"
            description="The most recent tasks across your accessible projects, with overdue items rising to the top."
          />

          {data.recentTasks.length ? (
            <Card className="overflow-hidden p-0">
              <div className="grid gap-px bg-slate-200/70">
                {data.recentTasks.map((task) => (
                  <div key={task.id} className="grid gap-4 bg-white px-6 py-4 md:grid-cols-[1fr_auto] md:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={badgeTone(task.status)}>{task.status.replace("_", " ")}</Badge>
                        <Badge tone={badgeTone(task.priority)}>{task.priority}</Badge>
                        <span className="text-xs font-medium uppercase tracking-[0.2em] text-slate-400">{task.projectName}</span>
                      </div>
                      <p className="text-base font-semibold text-slate-950">{task.title}</p>
                      <p className="text-sm text-slate-600">{task.assigneeName ? `Assigned to ${task.assigneeName}` : "Not assigned"}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Due</p>
                        <p className="text-sm font-semibold text-slate-950">{formatDate(task.dueDate)}</p>
                      </div>
                      <ButtonLink href={`/projects/${task.projectId}`} variant="secondary">
                        Open project
                      </ButtonLink>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <EmptyState
              title="No recent tasks"
              description="Once tasks are created, they will appear here with status and deadline context."
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}