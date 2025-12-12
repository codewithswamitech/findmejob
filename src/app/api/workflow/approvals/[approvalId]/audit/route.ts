import { NextResponse, type NextRequest } from "next/server";
import { getApproval } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { approvalId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const canReview =
    auth.user.roles.includes("reviewer") || auth.user.roles.includes("admin");

  if (!canReview) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const approval = getApproval(params.approvalId);
  if (!approval) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({ auditTrail: approval.auditTrail });
}
