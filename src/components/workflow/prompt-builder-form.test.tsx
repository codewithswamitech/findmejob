import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PromptBuilderForm } from "@/components/workflow/prompt-builder-form";
import type { WorkflowProduct, WorkflowTemplate } from "@/lib/workflow/types";

const product: WorkflowProduct = {
  id: "prod_1",
  name: "Test Product",
  plan: "Pro",
  planHighlights: ["Fast"],
  customerName: "Jordan",
  customerEmail: "jordan@example.com",
  customerPhone: "555",
  shippingAddress: "Somewhere",
  attributes: { color: "Blue" },
};

describe("PromptBuilderForm", () => {
  it("blocks submission when template placeholders are missing", async () => {
    const templates: WorkflowTemplate[] = [
      {
        id: "tmpl_1",
        name: "Bad",
        version: "v1",
        publishedContent: "Make {{unknown_placeholder}}",
        draftContent: "Make {{unknown_placeholder}}",
        updatedAt: new Date().toISOString(),
      },
    ];

    const onSubmit = vi.fn(async () => undefined);

    render(
      <PromptBuilderForm product={product} templates={templates} onSubmit={onSubmit} />
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /template placeholders need attention/i
    );

    const submit = screen.getByRole("button", {
      name: /submit generation request/i,
    });
    expect(submit).toBeDisabled();

    await userEvent.click(submit);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
