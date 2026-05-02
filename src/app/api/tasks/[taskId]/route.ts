import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { canEditTask } from "@/lib/permissions";
import { redirectTo, redirectWithError, redirectWithSuccess } from "@/lib/http";
import { optionalDateValue, taskStatusSchema, taskUpdateSchema } from "@/lib/validators";
import { readRequestRecord } from "@/lib/request";

async function loadTask(taskId: string) {
  return db.task.findUnique({
    where: { id: taskId },
    include: {
      project: {
        include: {
          members: true,
        },
      },
    },
  });
}

export async function POST(request: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return redirectTo(request, "/login");
  }

  const { taskId } = await context.params;
  const task = await loadTask(taskId);

  if (!task) {
    return redirectWithError(request, "/dashboard", "Task not found.");
  }

  const values = await readRequestRecord(request);
  const intent = values.intent ?? "update";

  if (intent === "delete") {
    if (!canEditTask(user, task.creatorId, task.assigneeId)) {
      return redirectWithError(request, `/projects/${task.projectId}`, "Only the creator, assignee, or an admin can delete this task.");
    }

    await db.task.delete({ where: { id: taskId } });
    return redirectWithSuccess(request, `/projects/${task.projectId}`, `Task ${task.title} deleted.`);
  }

  const statusCandidate = values.status;
  const statusParsed = statusCandidate ? taskStatusSchema.safeParse({ status: statusCandidate }) : null;

  if (statusCandidate && !statusParsed?.success) {
    return redirectWithError(request, `/projects/${task.projectId}`, "Choose a valid task status.");
  }

  const isStatusOnlyUpdate =
    statusCandidate &&
    !values.title &&
    !values.description &&
    !values.priority &&
    !values.dueDate &&
    !values.assigneeEmail;

  if (!isStatusOnlyUpdate && !canEditTask(user, task.creatorId, task.assigneeId)) {
    return redirectWithError(request, `/projects/${task.projectId}`, "Only the creator, assignee, or an admin can edit this task.");
  }

  const parsed = taskUpdateSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, `/projects/${task.projectId}`, parsed.error.issues[0]?.message ?? "Please review the task details.");
  }

  let assigneeId = task.assigneeId;

  if (parsed.data.assigneeEmail !== undefined) {
    if (parsed.data.assigneeEmail === "") {
      assigneeId = null;
    } else {
      const assignee = await db.user.findUnique({ where: { email: parsed.data.assigneeEmail.toLowerCase() } });

      if (!assignee) {
        return redirectWithError(request, `/projects/${task.projectId}`, "The assignee email does not belong to a user in the workspace.");
      }

      assigneeId = assignee.id;
      await db.projectMember.upsert({
        where: { projectId_userId: { projectId: task.projectId, userId: assignee.id } },
        create: { projectId: task.projectId, userId: assignee.id },
        update: {},
      });
    }
  }

  await db.task.update({
    where: { id: taskId },
    data: {
      ...(parsed.data.title ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined ? { description: parsed.data.description || null } : {}),
      ...(parsed.data.priority ? { priority: parsed.data.priority } : {}),
      ...(statusParsed?.success ? { status: statusParsed.data.status } : {}),
      ...(parsed.data.dueDate !== undefined ? { dueDate: optionalDateValue(parsed.data.dueDate) } : {}),
      assigneeId,
    },
  });

  return redirectWithSuccess(request, `/projects/${task.projectId}`, `Task ${task.title} updated.`);
}

export async function GET(request: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { taskId } = await context.params;
  const task = await loadTask(taskId);

  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const isMember = task.project.members.some((member) => member.userId === user.id);
  const canAccess = user.role === "ADMIN" || task.project.ownerId === user.id || isMember;

  if (!canAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ task });
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ taskId: string }> }) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return redirectTo(request, "/login");
  }

  const { taskId } = await context.params;
  const task = await loadTask(taskId);

  if (!task) {
    return redirectWithError(request, "/dashboard", "Task not found.");
  }

  if (!canEditTask(user, task.creatorId, task.assigneeId)) {
    return redirectWithError(request, `/projects/${task.projectId}`, "Only the creator, assignee, or an admin can delete this task.");
  }

  await db.task.delete({ where: { id: taskId } });
  return redirectWithSuccess(request, `/projects/${task.projectId}`, `Task ${task.title} deleted.`);
}