import { NextResponse, type NextRequest } from "next/server";
import { listTemplates } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";

export async function GET(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  return NextResponse.json({ templates: listTemplates() });
}
