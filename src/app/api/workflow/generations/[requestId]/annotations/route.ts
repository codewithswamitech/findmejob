import { NextResponse, type NextRequest } from "next/server";
import { listAnnotationHistory, saveAnnotation } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  return NextResponse.json({
    history: listAnnotationHistory(params.requestId),
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const body = (await request.json().catch(() => null)) as
    | { imageId?: string; shapes?: unknown }
    | null;

  const imageId = body?.imageId ?? "";
  const shapes = Array.isArray(body?.shapes) ? body?.shapes : [];

  const entry = saveAnnotation({
    generationId: params.requestId,
    payload: { imageId, shapes },
  });

  return NextResponse.json({ entry });
}
