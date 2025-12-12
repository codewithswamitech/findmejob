import { NextResponse, type NextRequest } from "next/server";
import { getTemplate, publishTemplate } from "@/lib/workflow/store";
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

  const validation = validateTemplatePlaceholders(template.draftContent);
  if (validation.invalid.length > 0) {
    return NextResponse.json(
      {
        error: "Template validation failed",
        details: validation.invalid,
      },
      { status: 422 }
    );
  }

  const published = publishTemplate(templateId);
  if (!published) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ template: published });
}
