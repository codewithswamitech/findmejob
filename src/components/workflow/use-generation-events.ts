"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { GenerationRequest } from "@/lib/workflow/types";

export function useGenerationEvents(generationId: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!generationId) return;

    let source: EventSource | null = null;

    try {
      source = new EventSource(
        `/api/workflow/generations/${encodeURIComponent(generationId)}/events`,
        { withCredentials: true }
      );

      source.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data) as Partial<GenerationRequest>;
          queryClient.setQueryData(
            ["workflow", "generation", generationId],
            (current: { generation: GenerationRequest } | undefined) => {
              if (!current) return current;
              return {
                generation: {
                  ...current.generation,
                  ...parsed,
                },
              };
            }
          );
        } catch {
          // ignore
        }
      };
    } catch {
      // ignore
    }

    return () => {
      source?.close();
    };
  }, [generationId, queryClient]);
}
