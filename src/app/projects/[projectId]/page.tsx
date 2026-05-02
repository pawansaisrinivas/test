import { notFound, redirect } from "next/navigation";
import { ArrowLeft, CheckSquare2, FolderKanban, Plus, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { AlertBanner, Badge, Button, ButtonLink, Card, EmptyState, Input, ProgressBar, SectionHeader, Select, Textarea, type BadgeTone } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { getProjectData } from "@/lib/dashboard";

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

function statusTone(status: string): BadgeTone {
  switch (status) {
    case "DONE":
      return "success";
    case "IN_PROGRESS":
      return "sky";
    case "REVIEW":
      return "warning";
    default:
      return "neutral";
  }
}

function priorityTone(priority: string): BadgeTone {
  switch (priority) {
    case "URGENT":
      return "danger";
    case "HIGH":
      return "warning";
    default:
      return "slate";
  }
}

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ projectId: string }>;
  searchParams?: Promise<{ error?: string; success?: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const { projectId } = await params;
  const projectData = await getProjectData(user, projectId);

  if (!projectData) {
    notFound();
  }

  const resolvedSearchParams = (await searchParams) ?? {};
  const completed = projectData.tasks.filter((task) => task.status === "DONE").length;
  const progress = projectData.tasks.length ? Math.round((completed / projectData.tasks.length) * 100) : 0;

  return (
    <AppShell
      user={user}
      title={projectData.project.name}
      description={projectData.project.description || "A project workspace for team tasks, assignment, and progress tracking."}
      actions={
        <>
          <ButtonLink href="/dashboard" variant="secondary">
            <ArrowLeft className="h-4 w-4" /> Back to dashboard
          </ButtonLink>
          <ButtonLink href="#new-task">
            <Plus className="h-4 w-4" /> Add task
          </ButtonLink>
        </>
      }
    >
      <div className="space-y-6">
        {resolvedSearchParams.error ? <AlertBanner tone="danger">{resolvedSearchParams.error}</AlertBanner> : null}
        {resolvedSearchParams.success ? <AlertBanner tone="success">{resolvedSearchParams.success}</AlertBanner> : null}

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="space-y-5 p-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={projectData.project.color as BadgeTone}>{projectData.project.color}</Badge>
              <Badge tone="slate">Owner: {projectData.project.ownerName}</Badge>
              <Badge tone="emerald">{projectData.members.length} members</Badge>
            </div>

            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Progress</p>
              <h2 className="text-3xl font-semibold tracking-tight text-slate-950">{progress}% complete</h2>
              <ProgressBar value={progress} />
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Tasks</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{projectData.tasks.length}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Done</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">{completed}</p>
              </div>
              <div className="rounded-3xl bg-slate-50 p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Updated</p>
                <p className="mt-2 text-sm font-semibold text-slate-950">{formatDate(projectData.project.updatedAt)}</p>
              </div>
            </div>
          </Card>

          <Card className="space-y-4 p-6">
            <SectionHeader eyebrow="Team" title="Project members" description="Admins can add new members by email. Members stay visible here for quick coordination." />
            <form action={`/api/projects/${projectData.project.id}/members`} method="post" className="space-y-3">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Add by email</span>
                <Input type="email" name="email" placeholder="teammate@company.com" />
              </label>
              <Button type="submit" className="w-full sm:w-auto">
                <Users className="h-4 w-4" /> Add member
              </Button>
            </form>

            <div className="grid gap-3">
              {projectData.members.map((member) => (
                <div key={member.id} className="flex items-center justify-between gap-3 rounded-3xl border border-slate-200/80 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-950">{member.name}</p>
                    <p className="text-xs text-slate-500">{member.email}</p>
                  </div>
                  <Badge tone={member.role === "ADMIN" ? "violet" : "emerald"}>{member.role}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </section>

        <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]" id="new-task">
          <Card className="p-6">
            <SectionHeader eyebrow="Create task" title="Add work to this project" description="Assign it by email, set the priority, and define a deadline so progress is visible from day one." />
            <form action={`/api/projects/${projectData.project.id}/tasks`} method="post" className="mt-6 grid gap-4">
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Title</span>
                <Input type="text" name="title" required placeholder="Draft launch checklist" />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Description</span>
                <Textarea name="description" placeholder="Explain what needs to be done." />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Priority</span>
                  <Select name="priority" defaultValue="MEDIUM">
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="URGENT">Urgent</option>
                  </Select>
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-medium text-slate-700">Due date</span>
                  <Input type="date" name="dueDate" />
                </label>
              </div>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Assignee email</span>
                <Input type="email" name="assigneeEmail" placeholder="teammate@company.com" />
              </label>
              <Button type="submit" className="w-full sm:w-auto">
                <FolderKanban className="h-4 w-4" /> Create task
              </Button>
            </form>
          </Card>

          <Card className="p-6">
            <SectionHeader eyebrow="Settings" title="Project controls" description="Keep the project identity current or remove the board when the work is complete." />
            <form action={`/api/projects/${projectData.project.id}`} method="post" className="mt-6 grid gap-4">
              <input type="hidden" name="intent" value="update" />
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Project name</span>
                <Input type="text" name="name" defaultValue={projectData.project.name} required />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Description</span>
                <Textarea name="description" defaultValue={projectData.project.description ?? ""} />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-medium text-slate-700">Color</span>
                <Select name="color" defaultValue={projectData.project.color}>
                  <option value="sky">Sky</option>
                  <option value="violet">Violet</option>
                  <option value="amber">Amber</option>
                  <option value="emerald">Emerald</option>
                  <option value="rose">Rose</option>
                  <option value="slate">Slate</option>
                </Select>
              </label>
              <div className="flex flex-wrap gap-3">
                <Button type="submit">
                  <FolderKanban className="h-4 w-4" /> Save project
                </Button>
                <Button type="submit" variant="danger" formAction={`/api/projects/${projectData.project.id}`} formMethod="post" name="intent" value="delete">
                  Delete project
                </Button>
              </div>
            </form>
          </Card>
        </section>

        <section className="space-y-4">
          <SectionHeader
            eyebrow="Tasks"
            title="Task board"
            description="Use the dropdowns to move work through the pipeline. Members can update their assigned tasks while admins can manage everything."
          />

          {projectData.tasks.length ? (
            <div className="grid gap-4 xl:grid-cols-2">
              {projectData.tasks.map((task) => (
                <Card key={task.id} className="space-y-5 p-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={statusTone(task.status)}>{task.status.replace("_", " ")}</Badge>
                    <Badge tone={priorityTone(task.priority)}>{task.priority}</Badge>
                    <Badge tone="slate">{task.assignee?.name ? `Owner: ${task.assignee.name}` : "Unassigned"}</Badge>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold tracking-tight text-slate-950">{task.title}</h3>
                    <p className="text-sm leading-6 text-slate-600">{task.description || "No description added."}</p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="rounded-3xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Due</p>
                      <p className="mt-2 text-sm font-semibold text-slate-950">{formatDate(task.dueDate)}</p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Creator</p>
                      <p className="mt-2 text-sm font-semibold text-slate-950">{task.creator.name}</p>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-4">
                      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Updated</p>
                      <p className="mt-2 text-sm font-semibold text-slate-950">{formatDate(task.updatedAt)}</p>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                    <form action={`/api/tasks/${task.id}`} method="post" className="flex flex-wrap gap-3">
                      <input type="hidden" name="intent" value="update" />
                      <label className="min-w-40 flex-1 space-y-2">
                        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Status</span>
                        <Select name="status" defaultValue={task.status}>
                          <option value="TODO">Todo</option>
                          <option value="IN_PROGRESS">In progress</option>
                          <option value="REVIEW">Review</option>
                          <option value="DONE">Done</option>
                        </Select>
                      </label>
                      <Button type="submit" className="self-end">
                        <CheckSquare2 className="h-4 w-4" /> Update status
                      </Button>
                    </form>

                    <form action={`/api/tasks/${task.id}`} method="post" className="self-end">
                      <input type="hidden" name="intent" value="delete" />
                      <Button type="submit" variant="ghost" className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                        Delete
                      </Button>
                    </form>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No tasks yet"
              description="Create the first task above and start assigning work to the team."
              action={
                <ButtonLink href="#new-task">
                  <Plus className="h-4 w-4" /> Create task
                </ButtonLink>
              }
            />
          )}
        </section>
      </div>
    </AppShell>
  );
}