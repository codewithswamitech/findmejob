"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { AnnotationEditor } from "@/components/workflow/annotation-editor";
import { useGenerationEvents } from "@/components/workflow/use-generation-events";
import {
  createVariations,
  fetchGeneration,
  regenerateGeneration,
} from "@/lib/workflow/queries";

function statusLabel(status: string) {
  if (status === "queued") return "Queued";
  if (status === "processing") return "Processing";
  if (status === "completed") return "Completed";
  if (status === "failed") return "Failed";
  return status;
}

export function WorkspaceClient({ generationId }: { generationId: string }) {
  useGenerationEvents(generationId);
  const queryClient = useQueryClient();

  const genQuery = useQuery({
    queryKey: ["workflow", "generation", generationId],
    queryFn: () => fetchGeneration(generationId),
    refetchInterval: (query) => {
      const status = query.state.data?.generation.status;
      return status === "completed" || status === "failed" ? false : 1000;
    },
  });

  const generation = genQuery.data?.generation;

  const [selectedImageId, setSelectedImageId] = useState<string | null>(null);
  const selectedImage = useMemo(() => {
    if (!generation?.images.length) return null;
    const id = selectedImageId ?? generation.images[0]?.id;
    return generation.images.find((i) => i.id === id) ?? generation.images[0];
  }, [generation?.images, selectedImageId]);

  const regenerateMutation = useMutation({
    mutationFn: async () => regenerateGeneration(generationId),
    onSuccess: (res) => {
      queryClient.setQueryData(["workflow", "generation", generationId], res);
    },
  });

  const [variationCount, setVariationCount] = useState(2);
  const variationMutation = useMutation({
    mutationFn: async () => createVariations(generationId, variationCount),
    onSuccess: (res) => {
      queryClient.setQueryData(["workflow", "generation", generationId], res);
    },
  });

  if (genQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <Spinner />
        Loading workspace…
      </div>
    );
  }

  if (!generation || genQuery.isError) {
    return (
      <Card>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Workspace unavailable
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          The generation request could not be loaded.
        </p>
        <div className="mt-4">
          <Link
            href="/workflow/products"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Back to products
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              Generation workspace
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Request ID: <span className="font-mono">{generation.id}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
              {statusLabel(generation.status)}
            </Badge>
            <button
              type="button"
              onClick={() => genQuery.refetch()}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <div className="md:col-span-2">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              Status
            </h2>
            <div className="mt-2 rounded-md border border-gray-200 bg-white p-3 text-sm dark:border-gray-800 dark:bg-gray-950">
              {generation.status === "queued" && "Waiting for compute capacity…"}
              {generation.status === "processing" &&
                "Generating images (this will update automatically)…"}
              {generation.status === "completed" &&
                `Completed with ${generation.images.length} images.`}
              {generation.status === "failed" &&
                (generation.error ?? "Generation failed")}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              Controls
            </h2>
            <div className="mt-2 space-y-3 rounded-md border border-gray-200 bg-white p-3 text-sm dark:border-gray-800 dark:bg-gray-950">
              <Button
                type="button"
                disabled={regenerateMutation.isPending}
                onClick={() => regenerateMutation.mutate()}
                className="w-full"
              >
                {regenerateMutation.isPending ? "Regenerating…" : "Regenerate"}
              </Button>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-200">
                  Variations
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    min={1}
                    max={6}
                    value={variationCount}
                    onChange={(e) =>
                      setVariationCount(
                        Math.max(1, Math.min(6, Number(e.target.value)))
                      )
                    }
                    aria-label="Variation count"
                  />
                  <Button
                    type="button"
                    disabled={variationMutation.isPending}
                    onClick={() => variationMutation.mutate()}
                  >
                    Apply
                  </Button>
                </div>
              </div>

              {selectedImage && (
                <a
                  href={selectedImage.fullUrl}
                  download={`generation-${generation.id}-${selectedImage.id}.svg`}
                  className="inline-flex w-full items-center justify-center rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Download selected
                </a>
              )}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-base font-semibold text-gray-900 dark:text-white">
          Gallery
        </h2>

        {generation.status !== "completed" ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Images will appear once generation completes.
          </p>
        ) : generation.images.length === 0 ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            No images found.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {generation.images.map((img) => {
              const active = img.id === selectedImage?.id;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImageId(img.id)}
                  className={`overflow-hidden rounded-md border bg-white text-left shadow-sm transition hover:shadow dark:bg-gray-950 ${
                    active
                      ? "border-blue-500"
                      : "border-gray-200 dark:border-gray-800"
                  }`}
                >
                  <img
                    alt="Generated thumbnail"
                    src={img.url}
                    className="h-36 w-full object-cover"
                  />
                  <div className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400">
                    {img.id.slice(0, 8)}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {selectedImage && generation.status === "completed" && (
        <AnnotationEditor
          generationId={generation.id}
          imageId={selectedImage.id}
          imageUrl={selectedImage.fullUrl}
        />
      )}
    </div>
  );
}
