import { describe, expect, it } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { mswServer } from "@/test/server";
import { renderWithWorkflowProviders } from "@/test/render";
import ApprovalsPage from "@/app/workflow/(app)/admin/approvals/page";
import type { ApprovalItem } from "@/lib/workflow/types";

function createApproval(status: ApprovalItem["status"]): ApprovalItem {
  return {
    id: "appr_1",
    generationId: "gen_1",
    status,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    auditTrail: [],
  };
}

describe("ApprovalsPage", () => {
  it("allows a reviewer to approve with a comment", async () => {
    document.cookie = "wf_csrf=test";

    let approval: ApprovalItem = createApproval("pending");

    mswServer.use(
      http.get("/api/workflow/auth/me", () => {
        return HttpResponse.json({
          user: {
            id: "user_2",
            email: "reviewer@example.com",
            roles: ["user", "reviewer"],
          },
        });
      }),
      http.get("/api/workflow/approvals", () => {
        return HttpResponse.json({ approvals: [approval] });
      }),
      http.get("/api/workflow/approvals/:id/audit", () => {
        return HttpResponse.json({ auditTrail: approval.auditTrail });
      }),
      http.get("/api/workflow/generations/:id", () => {
        return HttpResponse.json({
          generation: {
            id: "gen_1",
            productId: "prod_1",
            templateId: "tmpl_1",
            prompt: "Hello",
            options: { aspectRatio: "1:1", style: "Photoreal", variations: 1 },
            status: "completed",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            images: [],
          },
        });
      }),
      http.post("/api/workflow/approvals/:id/approve", async ({ request }) => {
        const body = (await request.json()) as any;
        approval = {
          ...approval,
          status: "approved",
          auditTrail: [
            {
              id: "audit_1",
              createdAt: new Date().toISOString(),
              actorEmail: "reviewer@example.com",
              action: "approve",
              comment: body.comment,
            },
          ],
        };
        return HttpResponse.json({ approval });
      })
    );

    renderWithWorkflowProviders(<ApprovalsPage />);

    expect(await screen.findByText(/approvals/i)).toBeInTheDocument();

    await userEvent.type(
      await screen.findByLabelText(/reviewer comment/i),
      "Looks good"
    );

    await userEvent.click(screen.getByRole("button", { name: /approve/i }));

    await waitFor(() => {
      expect(screen.getAllByText(/approved/i).length).toBeGreaterThan(0);
    });

    expect(screen.getByText(/looks good/i)).toBeInTheDocument();
  });
});
