import { NextResponse, type NextRequest } from "next/server";
import { getTemplate } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";
import { validateTemplatePlaceholders } from "@/lib/workflow/template-validation";

export async function POST(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  if (!auth.user.roles.includes("admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const templateId = request.nextUrl.pathname.split("/").slice(-2)[0] ?? "";
  const template = getTemplate(templateId);
  if (!template) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = (await request.json().catch(() => null)) as
    | { draftContent?: string }
    | null;

  const draftContent = body?.draftContent ?? "";
  const validation = validateTemplatePlaceholders(draftContent);

  const errors = validation.invalid.map(
    (p) => `Unknown placeholder: {{${p}}}`
  );

  const diff = `--- published\n+++ draft\n@@\n${template.publishedContent}\n@@\n${draftContent}`;

  return NextResponse.json({
    valid: errors.length === 0,
    errors,
    diff,
  });
}
