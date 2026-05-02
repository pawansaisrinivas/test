import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { canViewProject } from "@/lib/permissions";
import { redirectTo, redirectWithError, redirectWithSuccess } from "@/lib/http";
import { readRequestRecord } from "@/lib/request";
import { optionalDateValue, taskCreateSchema } from "@/lib/validators";

async function loadProject(projectId: string) {
  return db.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
}

export async function POST(request: NextRequest, context: { params: Promise<{ projectId: string }> }) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return redirectTo(request, "/login");
  }

  const { projectId } = await context.params;
  const project = await loadProject(projectId);

  if (!project) {
    return redirectWithError(request, `/projects/${projectId}`, "Project not found.");
  }

  const isMember = project.members.some((member) => member.userId === user.id);

  if (!canViewProject(user, project.ownerId, isMember)) {
    return redirectWithError(request, `/projects/${projectId}`, "You do not have access to this project.");
  }

  const values = await readRequestRecord(request);
  const parsed = taskCreateSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, `/projects/${projectId}`, parsed.error.issues[0]?.message ?? "Please review the task details.");
  }

  let assigneeId: string | null = null;

  if (parsed.data.assigneeEmail) {
    const assignee = await db.user.findUnique({ where: { email: parsed.data.assigneeEmail.toLowerCase() } });

    if (!assignee) {
      return redirectWithError(request, `/projects/${projectId}`, "The assignee email does not belong to a user in the workspace.");
    }

    assigneeId = assignee.id;

    await db.projectMember.upsert({
      where: { projectId_userId: { projectId, userId: assignee.id } },
      create: { projectId, userId: assignee.id },
      update: {},
    });
  }

  const task = await db.task.create({
    data: {
      projectId,
      creatorId: user.id,
      title: parsed.data.title,
      description: parsed.data.description || null,
      priority: parsed.data.priority,
      dueDate: optionalDateValue(parsed.data.dueDate),
      assigneeId,
    },
  });

  return redirectWithSuccess(request, `/projects/${projectId}`, `Task ${task.title} created.`);
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}