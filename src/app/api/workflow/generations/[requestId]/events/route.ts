import type { NextRequest } from "next/server";
import { getGeneration } from "@/lib/workflow/store";
import { requireUser } from "@/lib/workflow/server-auth";

export async function GET(
  request: NextRequest,
  { params }: { params: { requestId: string } }
) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const encoder = new TextEncoder();
  const generationId = params.requestId;

  let interval: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const push = () => {
        const generation = getGeneration(generationId);
        if (!generation) {
          controller.enqueue(
            encoder.encode(
              `event: error\ndata: ${JSON.stringify({ error: "Not found" })}\n\n`
            )
          );
          controller.close();
          if (interval) clearInterval(interval);
          return;
        }

        controller.enqueue(encoder.encode(`data: ${JSON.stringify(generation)}\n\n`));

        if (generation.status === "completed" || generation.status === "failed") {
          controller.close();
          if (interval) clearInterval(interval);
        }
      };

      push();
      interval = setInterval(push, 800);
    },
    cancel() {
      if (interval) clearInterval(interval);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
