"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import type { AnnotationShape } from "@/lib/workflow/types";
import { fetchAnnotationHistory, saveAnnotations } from "@/lib/workflow/queries";

type Tool = "rect" | "text";

type Point = { x: number; y: number };

function drawShapes(ctx: CanvasRenderingContext2D, shapes: AnnotationShape[]) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (const shape of shapes) {
    ctx.strokeStyle = shape.color;
    ctx.fillStyle = shape.color;
    ctx.lineWidth = 2;

    if (shape.type === "rect") {
      ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
    }

    if (shape.type === "text") {
      ctx.font = "16px Arial";
      ctx.fillText(shape.text, shape.x, shape.y);
    }
  }
}

export function AnnotationEditor({
  generationId,
  imageId,
  imageUrl,
}: {
  generationId: string;
  imageId: string;
  imageUrl: string;
}) {
  const queryClient = useQueryClient();

  const [tool, setTool] = useState<Tool>("rect");
  const [color, setColor] = useState("#ef4444");
  const [textValue, setTextValue] = useState("Note");
  const [shapes, setShapes] = useState<AnnotationShape[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const startRef = useRef<Point | null>(null);

  const historyQuery = useQuery({
    queryKey: ["workflow", "annotations", generationId],
    queryFn: () => fetchAnnotationHistory(generationId),
    enabled: Boolean(generationId),
  });

  const history = historyQuery.data?.history ?? [];

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width));
      canvas.height = Math.max(1, Math.floor(rect.height));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      drawShapes(ctx, shapes);
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [shapes]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;
    drawShapes(ctx, shapes);
  }, [shapes]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { imageId, shapes };
      return saveAnnotations(generationId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["workflow", "annotations", generationId],
      });
    },
  });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (tool !== "rect") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    startRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (tool !== "rect") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const start = startRef.current;
    startRef.current = null;
    if (!start) return;

    const rect = canvas.getBoundingClientRect();
    const end = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    const x = Math.min(start.x, end.x);
    const y = Math.min(start.y, end.y);
    const width = Math.abs(end.x - start.x);
    const height = Math.abs(end.y - start.y);

    if (width < 5 || height < 5) return;

    setShapes((prev) => [
      ...prev,
      { type: "rect", x, y, width, height, color },
    ]);
  };

  const summary = useMemo(() => {
    const rects = shapes.filter((s) => s.type === "rect").length;
    const texts = shapes.filter((s) => s.type === "text").length;
    return { rects, texts };
  }, [shapes]);

  return (
    <Card>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Annotations
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Rectangles: {summary.rects} · Text: {summary.texts}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm text-gray-700 dark:text-gray-200">
            Tool
            <Select
              value={tool}
              onChange={(e) => setTool(e.target.value as Tool)}
              className="ml-2 w-36"
              aria-label="Annotation tool"
            >
              <option value="rect">Rectangle</option>
              <option value="text">Text</option>
            </Select>
          </label>

          <label className="text-sm text-gray-700 dark:text-gray-200">
            Color
            <Input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="ml-2 h-9 w-12 p-1"
              aria-label="Annotation color"
            />
          </label>

          {tool === "text" && (
            <Input
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              className="w-44"
              aria-label="Annotation text"
            />
          )}

          <Button
            type="button"
            onClick={() => {
              if (tool === "rect") {
                setShapes((prev) => [
                  ...prev,
                  {
                    type: "rect",
                    x: 30,
                    y: 30,
                    width: 180,
                    height: 120,
                    color,
                  },
                ]);
              } else {
                setShapes((prev) => [
                  ...prev,
                  { type: "text", x: 40, y: 60, text: textValue, color },
                ]);
              }
            }}
          >
            Add
          </Button>

          <button
            type="button"
            onClick={() => setShapes([])}
            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            Clear
          </button>

          <Button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      {saveMutation.isError && (
        <div role="alert" className="mt-3 text-sm text-red-700">
          Failed to save annotations
        </div>
      )}

      <div
        ref={containerRef}
        className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-md border border-gray-200 bg-black dark:border-gray-800"
      >
        <img
          alt="Selected generation"
          src={imageUrl}
          className="absolute inset-0 h-full w-full object-contain"
        />
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="absolute inset-0 h-full w-full touch-none"
          aria-label="Annotation canvas"
        />
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          History
        </h3>

        {historyQuery.isLoading ? (
          <div className="mt-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <Spinner />
            Loading history…
          </div>
        ) : history.length === 0 ? (
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            No saved annotations yet.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm dark:border-gray-800 dark:bg-gray-950"
              >
                <div>
                  <div className="font-medium text-gray-900 dark:text-white">
                    {new Date(entry.createdAt).toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Shapes: {entry.shapes.length}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShapes(entry.shapes)}
                  className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  View
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
