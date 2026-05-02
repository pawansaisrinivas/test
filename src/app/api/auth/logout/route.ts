import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie, destroySession, SESSION_COOKIE } from "@/lib/auth";
import { redirectTo } from "@/lib/http";

export async function GET(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  if (token) {
    await destroySession(token);
  }

  const response = redirectTo(request, "/");
  clearSessionCookie(response);
  return response;
}

export function POST(request: NextRequest) {
  return GET(request);
}

export function DELETE(request: NextRequest) {
  return GET(request);
}

export function OPTIONS() {
  return NextResponse.json({}, { status: 204 });
}