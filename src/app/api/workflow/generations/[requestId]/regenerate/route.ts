import { NextResponse, type NextRequest } from "next/server";
import { regenerateGeneration } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const generation = regenerateGeneration(params.requestId);
  if (!generation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ generation });
}
