export function formDataToRecord(formData: FormData) {
  return Object.fromEntries(
    Array.from(formData.entries()).map(([key, value]) => [key, typeof value === "string" ? value : ""]),
  ) as Record<string, string>;
}

export async function readRequestRecord(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const json = (await request.json()) as Record<string, unknown>;
    return Object.fromEntries(
      Object.entries(json).map(([key, value]) => [key, typeof value === "string" ? value : value == null ? "" : String(value)]),
    ) as Record<string, string>;
  }

  return formDataToRecord(await request.formData());
}