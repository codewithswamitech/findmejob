import { workflowFetch } from "@/lib/workflow/api-client";
import type {
  ApprovalItem,
  AnnotationHistoryEntry,
  GenerationRequest,
  WorkflowProduct,
  WorkflowTemplate,
} from "@/lib/workflow/types";

export async function fetchProducts() {
  return workflowFetch<{ products: WorkflowProduct[] }>(
    "/api/workflow/products"
  );
}

export async function fetchTemplates() {
  return workflowFetch<{ templates: WorkflowTemplate[] }>(
    "/api/workflow/templates"
  );
}

export async function fetchTemplate(templateId: string) {
  return workflowFetch<{ template: WorkflowTemplate }>(
    `/api/workflow/templates/${templateId}`
  );
}

export async function updateTemplateDraft(templateId: string, draftContent: string) {
  return workflowFetch<{ template: WorkflowTemplate }>(
    `/api/workflow/templates/${templateId}`,
    {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draftContent }),
    }
  );
}

export async function publishTemplate(templateId: string) {
  return workflowFetch<{ template: WorkflowTemplate }>(
    `/api/workflow/templates/${templateId}/publish`,
    { method: "POST" }
  );
}

export async function validateTemplate(templateId: string, draftContent: string) {
  return workflowFetch<{ valid: boolean; errors: string[]; diff: string }>(
    `/api/workflow/templates/${templateId}/validate`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ draftContent }),
    }
  );
}

export async function createGeneration(payload: {
  productId: string;
  templateId: string;
  userPrompt: string;
  options: { aspectRatio: string; style: string; variations: number };
}) {
  return workflowFetch<{ generation: GenerationRequest }>(
    "/api/workflow/generations",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export async function fetchGeneration(generationId: string) {
  return workflowFetch<{ generation: GenerationRequest }>(
    `/api/workflow/generations/${generationId}`
  );
}

export async function regenerateGeneration(generationId: string) {
  return workflowFetch<{ generation: GenerationRequest }>(
    `/api/workflow/generations/${generationId}/regenerate`,
    { method: "POST" }
  );
}

export async function createVariations(generationId: string, variations: number) {
  return workflowFetch<{ generation: GenerationRequest }>(
    `/api/workflow/generations/${generationId}/variations`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ variations }),
    }
  );
}

export async function fetchAnnotationHistory(generationId: string) {
  return workflowFetch<{ history: AnnotationHistoryEntry[] }>(
    `/api/workflow/generations/${generationId}/annotations`
  );
}

export async function saveAnnotations(generationId: string, payload: unknown) {
  return workflowFetch<{ entry: AnnotationHistoryEntry }>(
    `/api/workflow/generations/${generationId}/annotations`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
}

export async function fetchApprovals() {
  return workflowFetch<{ approvals: ApprovalItem[] }>(
    "/api/workflow/approvals"
  );
}

export async function approve(approvalId: string, comment: string) {
  return workflowFetch<{ approval: ApprovalItem }>(
    `/api/workflow/approvals/${approvalId}/approve`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ comment }),
    }
  );
}

export async function reject(approvalId: string, comment: string) {
  return workflowFetch<{ approval: ApprovalItem }>(
    `/api/workflow/approvals/${approvalId}/reject`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ comment }),
    }
  );
}

export async function fetchAudit(approvalId: string) {
  return workflowFetch<{ auditTrail: ApprovalItem["auditTrail"] }>(
    `/api/workflow/approvals/${approvalId}/audit`
  );
}

export async function fetchMetrics() {
  return workflowFetch<{
    budgetTotal: number;
    budgetUsed: number;
    usedRatio: number;
    completedGenerations: number;
    pendingApprovals: number;
  }>("/api/workflow/metrics");
}
