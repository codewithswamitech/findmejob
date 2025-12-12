import { NextResponse, type NextRequest } from "next/server";
import { getGeneration } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const generation = getGeneration(params.requestId);
  if (!generation) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ generation });
}
