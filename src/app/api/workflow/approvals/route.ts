import { NextResponse, type NextRequest } from "next/server";
import { listApprovals } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";

export async function GET(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const canReview =
    auth.user.roles.includes("reviewer") || auth.user.roles.includes("admin");

  if (!canReview) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ approvals: listApprovals() });
}
