"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RoleGuard } from "@/components/workflow/role-guard";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  fetchTemplate,
  publishTemplate,
  updateTemplateDraft,
  validateTemplate,
} from "@/lib/workflow/queries";
import { validateTemplatePlaceholders } from "@/lib/workflow/template-validation";
import { TemplateDiff } from "@/components/workflow/template-diff";

export function TemplateEditorClient({ templateId }: { templateId: string }) {
  const queryClient = useQueryClient();

  const templateQuery = useQuery({
    queryKey: ["workflow", "template", templateId],
    queryFn: () => fetchTemplate(templateId),
  });

  const template = templateQuery.data?.template;

  const [draft, setDraft] = useState<string | null>(null);

  const draftValue = draft ?? template?.draftContent ?? "";

  const localValidation = useMemo(() => {
    return validateTemplatePlaceholders(draftValue);
  }, [draftValue]);

  const saveMutation = useMutation({
    mutationFn: async () => updateTemplateDraft(templateId, draftValue),
    onSuccess: (res) => {
      queryClient.setQueryData(["workflow", "template", templateId], res);
      queryClient.invalidateQueries({ queryKey: ["workflow", "templates"] });
    },
  });

  const validateMutation = useMutation({
    mutationFn: async () => validateTemplate(templateId, draftValue),
  });

  const publishMutation = useMutation({
    mutationFn: async () => publishTemplate(templateId),
    onSuccess: (res) => {
      queryClient.setQueryData(["workflow", "template", templateId], res);
      queryClient.invalidateQueries({ queryKey: ["workflow", "templates"] });
      validateMutation.reset();
    },
  });

  const canPublish =
    localValidation.invalid.length === 0 &&
    (validateMutation.data?.valid ?? true) &&
    !publishMutation.isPending;

  if (templateQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <Spinner />
        Loading template…
      </div>
    );
  }

  if (!template || templateQuery.isError) {
    return (
      <Card>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Template not found
        </h1>
        <div className="mt-4">
          <Link
            href="/workflow/admin/templates"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Back
          </Link>
        </div>
      </Card>
    );
  }

  return (
    <RoleGuard required="admin">
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
              {template.name}
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Version {template.version}
            </p>
          </div>
          <Link
            href="/workflow/admin/templates"
            className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
          >
            Back to templates
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Draft
            </h2>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Invalid placeholders are blocked from publishing.
            </p>

            <Textarea
              value={draftValue}
              onChange={(e) => setDraft(e.target.value)}
              rows={10}
              className="mt-3 font-mono"
              aria-label="Draft template"
            />

            {localValidation.invalid.length > 0 && (
              <div
                role="alert"
                className="mt-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-900 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200"
              >
                Invalid placeholders: {localValidation.invalid.join(", ")}
              </div>
            )}

            <div className="mt-4 flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={saveMutation.isPending}
                onClick={() => saveMutation.mutate()}
              >
                {saveMutation.isPending ? "Saving…" : "Save draft"}
              </Button>
              <button
                type="button"
                onClick={() => validateMutation.mutate()}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Validate
              </button>
              <Button
                type="button"
                disabled={!canPublish}
                onClick={() => publishMutation.mutate()}
              >
                {publishMutation.isPending ? "Publishing…" : "Publish"}
              </Button>
            </div>

            {validateMutation.isError && (
              <div role="alert" className="mt-3 text-sm text-red-700">
                Validation failed
              </div>
            )}

            {validateMutation.data && (
              <div
                className={`mt-3 rounded-md border p-3 text-sm ${
                  validateMutation.data.valid
                    ? "border-green-200 bg-green-50 text-green-900 dark:border-green-900/40 dark:bg-green-900/20 dark:text-green-200"
                    : "border-red-200 bg-red-50 text-red-900 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200"
                }`}
              >
                {validateMutation.data.valid
                  ? "Backend validation passed"
                  : "Backend validation failed"}
                {validateMutation.data.errors.length > 0 && (
                  <ul className="mt-2 list-disc pl-5">
                    {validateMutation.data.errors.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Published
            </h2>
            <pre className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-sm text-gray-900 dark:bg-gray-950 dark:text-gray-100">
              {template.publishedContent}
            </pre>
          </Card>
        </div>

        <TemplateDiff published={template.publishedContent} draft={draftValue} />

        {validateMutation.data?.diff && (
          <Card>
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Backend diff
            </h2>
            <pre className="mt-3 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-xs text-gray-900 dark:bg-gray-950 dark:text-gray-100">
              {validateMutation.data.diff}
            </pre>
          </Card>
        )}
      </div>
    </RoleGuard>
  );
}
