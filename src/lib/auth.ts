import crypto from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextResponse } from "next/server";
import { db } from "./db";

export const SESSION_COOKIE = "ttm_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

export type AppUser = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MEMBER";
};

type CookieStoreLike = {
  cookies: {
    get(name: string): { value: string } | undefined;
  };
};

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

async function loadUserFromToken(token?: string) {
  if (!token) {
    return null;
  }

  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });

  if (!session) {
    return null;
  }

  if (session.expiresAt.getTime() < Date.now()) {
    await db.session.delete({ where: { id: session.id } }).catch(() => undefined);
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    role: session.user.role,
  } satisfies AppUser;
}

export async function createSession(userId: string) {
  const token = crypto.randomBytes(32).toString("hex");
  await db.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + SESSION_DURATION_SECONDS * 1000),
    },
  });

  return token;
}

export async function destroySession(token: string) {
  await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}

export function setSessionCookie(response: NextResponse, token: string) {
  response.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export function clearSessionCookie(response: NextResponse) {
  response.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  return loadUserFromToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function getCurrentUserFromRequest(request: CookieStoreLike) {
  return loadUserFromToken(request.cookies.get(SESSION_COOKIE)?.value);
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export function isAdmin(user: AppUser) {
  return user.role === "ADMIN";
}