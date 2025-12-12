"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { buildPlaceholderMap, mergeTemplate } from "@/lib/workflow/placeholders";
import type {
  GenerationOptions,
  WorkflowProduct,
  WorkflowTemplate,
} from "@/lib/workflow/types";

export function PromptBuilderForm({
  product,
  templates,
  onSubmit,
}: {
  product: WorkflowProduct;
  templates: WorkflowTemplate[];
  onSubmit: (payload: {
    templateId: string;
    userPrompt: string;
    options: GenerationOptions;
    mergedPrompt: string;
  }) => Promise<void>;
}) {
  const [templateId, setTemplateId] = useState(templates[0]?.id ?? "");
  const [userPrompt, setUserPrompt] = useState("");

  const [options, setOptions] = useState<GenerationOptions>({
    aspectRatio: "1:1",
    style: "Photoreal",
    variations: 2,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const template = templates.find((t) => t.id === templateId) ?? templates[0];

  const merged = useMemo(() => {
    if (!template) {
      return {
        merged: "",
        placeholders: [],
        missing: [],
        empty: [],
      };
    }

    const values = buildPlaceholderMap({
      product,
      options,
      userPrompt,
    });

    return mergeTemplate({ template: template.publishedContent, values });
  }, [options, product, template, userPrompt]);

  const hasCoverageErrors = merged.missing.length > 0 || merged.empty.length > 0;

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <Card>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Build your prompt
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Product: <span className="font-medium">{product.name}</span>
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="template"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Template
              </label>
              <Select
                id="template"
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                className="mt-1"
              >
                {templates.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.version})
                  </option>
                ))}
              </Select>
              {template && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Updated: {new Date(template.updatedAt).toLocaleString()}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="aspectRatio"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Aspect ratio
              </label>
              <Select
                id="aspectRatio"
                value={options.aspectRatio}
                onChange={(e) =>
                  setOptions((o) => ({
                    ...o,
                    aspectRatio: e.target.value as GenerationOptions["aspectRatio"],
                  }))
                }
                className="mt-1"
              >
                <option value="1:1">1:1</option>
                <option value="4:3">4:3</option>
                <option value="16:9">16:9</option>
              </Select>
            </div>

            <div>
              <label
                htmlFor="style"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Style
              </label>
              <Select
                id="style"
                value={options.style}
                onChange={(e) =>
                  setOptions((o) => ({
                    ...o,
                    style: e.target.value as GenerationOptions["style"],
                  }))
                }
                className="mt-1"
              >
                <option value="Photoreal">Photoreal</option>
                <option value="Illustration">Illustration</option>
                <option value="Minimal">Minimal</option>
              </Select>
            </div>

            <div>
              <label
                htmlFor="variations"
                className="block text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                Variations
              </label>
              <Input
                id="variations"
                type="number"
                min={1}
                max={6}
                value={options.variations}
                onChange={(e) =>
                  setOptions((o) => ({
                    ...o,
                    variations: Math.max(1, Math.min(6, Number(e.target.value))),
                  }))
                }
                className="mt-1"
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="userPrompt"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Your prompt
            </label>
            <Textarea
              id="userPrompt"
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              rows={4}
              placeholder="Add extra details to guide generation…"
              className="mt-1"
            />
          </div>

          {hasCoverageErrors && (
            <div
              role="alert"
              className="mt-4 rounded-md border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-900 dark:border-yellow-900/30 dark:bg-yellow-900/20 dark:text-yellow-200"
            >
              <div className="font-medium">Template placeholders need attention</div>
              {merged.missing.length > 0 && (
                <div className="mt-1">
                  Missing: <span className="font-mono">{merged.missing.join(", ")}</span>
                </div>
              )}
              {merged.empty.length > 0 && (
                <div className="mt-1">
                  Empty values: <span className="font-mono">{merged.empty.join(", ")}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-6">
            <Button
              type="button"
              disabled={submitting || !template || hasCoverageErrors}
              onClick={async () => {
                if (!template) return;
                setSubmitting(true);
                setError(null);
                try {
                  await onSubmit({
                    templateId: template.id,
                    userPrompt,
                    options,
                    mergedPrompt: merged.merged,
                  });
                } catch (err) {
                  setError(
                    err instanceof Error ? err.message : "Failed to submit prompt"
                  );
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              {submitting ? "Submitting…" : "Submit generation request"}
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Merged prompt preview
          </h2>
          <pre className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            {merged.merged || "Select a template to preview."}
          </pre>
        </Card>
      </div>

      <div>
        <Card>
          <h2 className="text-base font-semibold text-gray-900 dark:text-white">
            Summary
          </h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-600 dark:text-gray-300">Product</dt>
              <dd className="font-medium text-gray-900 dark:text-white">
                {product.name}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-600 dark:text-gray-300">Template</dt>
              <dd className="font-medium text-gray-900 dark:text-white">
                {template?.name ?? "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-600 dark:text-gray-300">Style</dt>
              <dd className="font-medium text-gray-900 dark:text-white">
                {options.style}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-600 dark:text-gray-300">Aspect ratio</dt>
              <dd className="font-medium text-gray-900 dark:text-white">
                {options.aspectRatio}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-gray-600 dark:text-gray-300">Variations</dt>
              <dd className="font-medium text-gray-900 dark:text-white">
                {options.variations}
              </dd>
            </div>
          </dl>

          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            Validation checks that all template placeholders are available from
            product data, selected options, or your prompt.
          </p>
        </Card>
      </div>
    </div>
  );
}
