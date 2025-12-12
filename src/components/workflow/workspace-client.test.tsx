import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { mswServer } from "@/test/server";
import { WorkspaceClient } from "@/components/workflow/workspace-client";

function wrap(ui: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
    },
  });

  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("WorkspaceClient", () => {
  it("shows status updates when polling returns a new status", async () => {
    vi.useFakeTimers();

    let calls = 0;
    mswServer.use(
      http.get("*/api/workflow/generations/:id", ({ params }) => {
        calls += 1;
        const status = calls < 2 ? "queued" : "completed";
        return HttpResponse.json({
          generation: {
            id: params.id,
            productId: "prod_1",
            templateId: "tmpl_1",
            prompt: "Prompt",
            options: { aspectRatio: "1:1", style: "Photoreal", variations: 1 },
            status,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            images:
              status === "completed"
                ? [
                    {
                      id: "img_1",
                      url: "data:image/svg+xml;charset=utf-8,",
                      fullUrl: "data:image/svg+xml;charset=utf-8,",
                    },
                  ]
                : [],
          },
        });
      })
    );

    wrap(<WorkspaceClient generationId="gen_1" />);

    expect(await screen.findByText(/queued/i)).toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(1100);

    await waitFor(() => {
      expect(screen.getByText(/completed/i)).toBeInTheDocument();
    });

    vi.useRealTimers();
  });
});
