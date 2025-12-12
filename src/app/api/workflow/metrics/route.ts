import { NextResponse, type NextRequest } from "next/server";
import { computeMetrics } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";

export async function GET(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  if (!auth.user.roles.includes("admin")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json(computeMetrics());
}
