export type WorkflowRole = "user" | "reviewer" | "admin" | "pii:read";

export type WorkflowUser = {
  id: string;
  email: string;
  roles: WorkflowRole[];
};

export type WorkflowProduct = {
  id: string;
  name: string;
  plan: "Basic" | "Pro" | "Enterprise";
  planHighlights: string[];

  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;

  attributes: Record<string, string>;
};

export type WorkflowTemplate = {
  id: string;
  name: string;
  version: string;
  publishedContent: string;
  draftContent: string;
  updatedAt: string;
};

export type GenerationOptions = {
  aspectRatio: "1:1" | "4:3" | "16:9";
  style: "Photoreal" | "Illustration" | "Minimal";
  variations: number;
};

export type GenerationImage = {
  id: string;
  url: string;
  fullUrl: string;
};

export type GenerationStatus = "queued" | "processing" | "completed" | "failed";

export type GenerationRequest = {
  id: string;
  productId: string;
  templateId: string;
  prompt: string;
  options: GenerationOptions;
  status: GenerationStatus;
  createdAt: string;
  updatedAt: string;
  images: GenerationImage[];
  error?: string;
};

export type AnnotationShape =
  | {
      type: "rect";
      x: number;
      y: number;
      width: number;
      height: number;
      color: string;
    }
  | {
      type: "text";
      x: number;
      y: number;
      text: string;
      color: string;
    };

export type AnnotationPayload = {
  imageId: string;
  shapes: AnnotationShape[];
};

export type AnnotationHistoryEntry = {
  id: string;
  createdAt: string;
  imageId: string;
  shapes: AnnotationShape[];
};

export type ApprovalStatus = "pending" | "approved" | "rejected";

export type ApprovalAuditEntry = {
  id: string;
  createdAt: string;
  actorEmail: string;
  action: "approve" | "reject";
  comment?: string;
};

export type ApprovalItem = {
  id: string;
  generationId: string;
  status: ApprovalStatus;
  createdAt: string;
  updatedAt: string;
  auditTrail: ApprovalAuditEntry[];
};
