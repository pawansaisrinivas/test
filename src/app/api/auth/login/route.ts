import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import { createSession, getCurrentUserFromRequest, setSessionCookie } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirectTo, redirectWithError } from "@/lib/http";
import { readRequestRecord } from "@/lib/request";
import { loginSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  const currentUser = await getCurrentUserFromRequest(request);

  if (currentUser) {
    return redirectTo(request, "/dashboard");
  }

  const values = await readRequestRecord(request);
  const parsed = loginSchema.safeParse(values);

  if (!parsed.success) {
    return redirectWithError(request, "/login", parsed.error.issues[0]?.message ?? "Please review your login details.");
  }

  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });

  if (!user) {
    return redirectWithError(request, "/login", "Invalid email or password.");
  }

  const passwordMatches = await bcrypt.compare(parsed.data.password, user.passwordHash);

  if (!passwordMatches) {
    return redirectWithError(request, "/login", "Invalid email or password.");
  }

  const token = await createSession(user.id);
  const response = redirectTo(request, "/dashboard");
  setSessionCookie(response, token);
  return response;
}

export function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}