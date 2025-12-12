import { describe, expect, it } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { mswServer } from "@/test/server";
import { AnnotationEditor } from "@/components/workflow/annotation-editor";
import type { AnnotationHistoryEntry } from "@/lib/workflow/types";

function wrap(ui: React.ReactNode) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, refetchOnWindowFocus: false },
    },
  });

  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("AnnotationEditor", () => {
  it("saves annotations and shows them in history", async () => {
    let history: AnnotationHistoryEntry[] = [];

    mswServer.use(
      http.get("*/api/workflow/generations/:id/annotations", () => {
        return HttpResponse.json({ history });
      }),
      http.post("*/api/workflow/generations/:id/annotations", async ({ request }) => {
        const body = (await request.json()) as any;
        const entry: AnnotationHistoryEntry = {
          id: "ann_1",
          createdAt: new Date().toISOString(),
          imageId: body.imageId,
          shapes: body.shapes,
        };
        history = [entry, ...history];
        return HttpResponse.json({ entry });
      })
    );

    wrap(
      <AnnotationEditor
        generationId="gen_1"
        imageId="img_1"
        imageUrl="data:image/svg+xml;charset=utf-8,"
      />
    );

    await userEvent.click(screen.getByRole("button", { name: /^add$/i }));
    await userEvent.click(screen.getByRole("button", { name: /^save$/i }));

    await waitFor(() => {
      expect(screen.getByText(/shapes: 1/i)).toBeInTheDocument();
    });
  });
});
