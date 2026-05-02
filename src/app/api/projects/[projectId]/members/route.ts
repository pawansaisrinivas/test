import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { canManageProject } from "@/lib/permissions";
import { redirectTo, redirectWithError, redirectWithSuccess } from "@/lib/http";
import { readRequestRecord } from "@/lib/request";
import { projectMemberSchema } from "@/lib/validators";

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

  if (!canManageProject(user, project.ownerId)) {
    return redirectWithError(request, `/projects/${projectId}`, "Only admins or project owners can manage members.");
  }

  const values = await readRequestRecord(request);
  const parsed = projectMemberSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, `/projects/${projectId}`, parsed.error.issues[0]?.message ?? "Enter a valid email.");
  }

  const memberUser = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });

  if (!memberUser) {
    return redirectWithError(request, `/projects/${projectId}`, "No user exists with that email address.");
  }

  const existingMembership = await db.projectMember.findUnique({
    where: {
      projectId_userId: {
        projectId,
        userId: memberUser.id,
      },
    },
  });

  if (existingMembership) {
    return redirectWithError(request, `/projects/${projectId}`, `${memberUser.name} is already on this project.`);
  }

  await db.projectMember.create({
    data: {
      projectId,
      userId: memberUser.id,
    },
  });

  return redirectWithSuccess(request, `/projects/${projectId}`, `${memberUser.name} added to the team.`);
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}