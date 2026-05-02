import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUserFromRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirectTo, redirectWithError, redirectWithSuccess } from "@/lib/http";
import { readRequestRecord } from "@/lib/request";
import { projectSchema } from "@/lib/validators";

export async function GET(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const projects = await db.project.findMany({
    where:
      user.role === "ADMIN"
        ? {}
        : { OR: [{ ownerId: user.id }, { members: { some: { userId: user.id } } }] },
    orderBy: [{ updatedAt: "desc" }],
    include: {
      members: true,
      tasks: true,
    },
  });

  return NextResponse.json({ projects });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUserFromRequest(request);

  if (!user) {
    return redirectTo(request, "/login");
  }

  const values = await readRequestRecord(request);
  const parsed = projectSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, "/dashboard", parsed.error.issues[0]?.message ?? "Please review the project details.");
  }

  const project = await db.project.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
      color: parsed.data.color,
      ownerId: user.id,
      members: {
        create: [{ userId: user.id }],
      },
    },
  });

  return redirectWithSuccess(request, `/projects/${project.id}`, `Project ${project.name} created.`);
}