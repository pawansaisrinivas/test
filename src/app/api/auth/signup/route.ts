import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { createSession, getCurrentUserFromRequest, setSessionCookie } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirectTo, redirectWithError } from "@/lib/http";
import { readRequestRecord } from "@/lib/request";
import { signupSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUserFromRequest(request);

  if (currentUser) {
    return redirectTo(request, "/dashboard");
  }

  const values = await readRequestRecord(request);
  const parsed = signupSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, "/signup", parsed.error.issues[0]?.message ?? "Please review the signup details.");
  }

  const existingUser = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });

  if (existingUser) {
    return redirectWithError(request, "/signup", "An account with that email already exists.");
  }

  const totalUsers = await db.user.count();
  const role = totalUsers === 0 ? "ADMIN" : "MEMBER";

  const user = await db.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      passwordHash: await bcrypt.hash(parsed.data.password, 12),
      role,
    },
  });

  const token = await createSession(user.id);
  const response = redirectTo(request, "/dashboard");
  setSessionCookie(response, token);
  return response;
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}