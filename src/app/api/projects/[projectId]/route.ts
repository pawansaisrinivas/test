import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { canManageProject } from "@/lib/permissions";
import { redirectTo, redirectWithError, redirectWithSuccess } from "@/lib/http";
import { readRequestRecord } from "@/lib/request";
import { projectSchema } from "@/lib/validators";

async function loadProject(projectId: string) {
  return db.project.findUnique({
    where: { id: projectId },
    include: { members: true },
  });
}

export async function GET(request: NextRequest, context: { params: Promise<{ projectId: string }> }) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await context.params;
  const project = await loadProject(projectId);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const hasAccess = user.role === "ADMIN" || project.ownerId === user.id || project.members.some((member) => member.userId === user.id);

  if (!hasAccess) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ project });
}

export async function POST(request: NextRequest, context: { params: Promise<{ projectId: string }> }) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return redirectTo(request, "/login");
  }

  const { projectId } = await context.params;
  const project = await loadProject(projectId);

  if (!project) {
    return redirectWithError(request, "/dashboard", "Project not found.");
  }

  const values = await readRequestRecord(request);
  const intent = values.intent ?? "update";

  if (intent === "delete") {
    if (!canManageProject(user, project.ownerId)) {
      return redirectWithError(request, `/projects/${projectId}`, "Only admins or project owners can delete projects.");
    }

    await db.project.delete({ where: { id: projectId } });
    return redirectWithSuccess(request, "/dashboard", `Project ${project.name} deleted.`);
  }

  if (!canManageProject(user, project.ownerId)) {
    return redirectWithError(request, `/projects/${projectId}`, "Only admins or project owners can edit projects.");
  }

  const parsed = projectSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, `/projects/${projectId}`, parsed.error.issues[0]?.message ?? "Please review the project details.");
  }

  await db.project.update({
    where: { id: projectId },
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      color: parsed.data.color,
    },
  });

  return redirectWithSuccess(request, `/projects/${projectId}`, `Project ${parsed.data.name} updated.`);
}