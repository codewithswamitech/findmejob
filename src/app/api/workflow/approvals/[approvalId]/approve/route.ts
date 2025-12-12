import { NextResponse, type NextRequest } from "next/server";
import { getApproval, updateApproval } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";

export async function POST(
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

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const approval = getApproval(params.approvalId);
  if (!approval) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (approval.status !== "pending") {
    return NextResponse.json(
      { error: "Approval already resolved" },
      { status: 409 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { comment?: string }
    | null;

  const updated = updateApproval({
    approvalId: params.approvalId,
    status: "approved",
    actorEmail: auth.user.email,
    comment: body?.comment,
  });

  return NextResponse.json({ approval: updated });
}
