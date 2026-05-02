import { NextResponse } from "next/server";

export function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url));
}

export function redirectWithError(request: Request, path: string, message: string) {
  const url = new URL(path, request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url);
}

export function redirectWithSuccess(request: Request, path: string, message: string) {
  const url = new URL(path, request.url);
  url.searchParams.set("success", message);
  return NextResponse.redirect(url);
}