import { NextResponse, type NextRequest } from "next/server";
import { createVariations } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const body = (await request.json().catch(() => null)) as
    | { variations?: number }
    | null;

  const variations = Math.max(1, Math.min(6, Number(body?.variations ?? 2)));

  const generation = createVariations(params.requestId, variations);
  if (!generation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ generation });
}
