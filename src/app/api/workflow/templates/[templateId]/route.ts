import { NextResponse, type NextRequest } from "next/server";
import { getTemplate, updateTemplateDraft } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";

export async function GET(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const templateId = request.nextUrl.pathname.split("/").pop() ?? "";
  const template = getTemplate(templateId);

  if (!template) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ template });
}

export async function PUT(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  if (!auth.user.roles.includes("admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const body = (await request.json().catch(() => null)) as
    | { draftContent?: string }
    | null;

  const draftContent = body?.draftContent ?? "";

  const templateId = request.nextUrl.pathname.split("/").pop() ?? "";
  const updated = updateTemplateDraft(templateId, draftContent);
  if (!updated) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ template: updated });
}
