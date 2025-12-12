import type {
  AnnotationHistoryEntry,
  AnnotationPayload,
  ApprovalItem,
  GenerationOptions,
  GenerationRequest,
  WorkflowProduct,
  WorkflowTemplate,
  WorkflowUser,
} from "@/lib/workflow/types";

type Session = {
  userId: string;
  csrfToken: string;
};

type RefreshSession = {
  userId: string;
  accessToken: string;
};

type WorkflowStore = {
  users: WorkflowUser[];
  sessionsByAccessToken: Map<string, Session>;
  refreshByToken: Map<string, RefreshSession>;

  products: WorkflowProduct[];
  templates: WorkflowTemplate[];

  generationsById: Map<string, GenerationRequest>;
  approvalsById: Map<string, ApprovalItem>;
  annotationHistoryByGenerationId: Map<string, AnnotationHistoryEntry[]>;
};

function randomId(prefix: string) {
  return `${prefix}_${crypto.randomUUID()}`;
}

function nowIso() {
  return new Date().toISOString();
}

function svgDataUrl(label: string, bg: string) {
  const svg = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768">\n  <rect width="100%" height="100%" fill="${bg}" />\n  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="54" fill="#ffffff">${label}</text>\n</svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function createDefaultStore(): WorkflowStore {
  const products: WorkflowProduct[] = [
    {
      id: "prod_1",
      name: "Acme Starter Kit",
      plan: "Pro",
      planHighlights: ["Priority support", "Commercial use", "Team seats"],
      customerName: "Jordan Lee",
      customerEmail: "jordan.lee@example.com",
      customerPhone: "+1 (555) 010-2000",
      shippingAddress: "123 Market St, Springfield",
      attributes: {
        color: "Midnight Blue",
        material: "Aluminum",
        sku: "ACM-START-PRO",
      },
    },
    {
      id: "prod_2",
      name: "Contoso Premium Bundle",
      plan: "Enterprise",
      planHighlights: ["SLA 99.9%", "Dedicated CSM", "SSO"],
      customerName: "Avery Chen",
      customerEmail: "avery.chen@example.com",
      customerPhone: "+1 (555) 010-3000",
      shippingAddress: "500 State Ave, Metropolis",
      attributes: {
        color: "Graphite",
        material: "Carbon fiber",
        sku: "CON-PREM-ENT",
      },
    },
  ];

  const templates: WorkflowTemplate[] = [
    {
      id: "tmpl_1",
      name: "Hero product shot",
      version: "v3",
      publishedContent:
        "Create a {{style}} hero image of {{product.name}} in {{product.attributes.color}}. Aspect ratio: {{aspect_ratio}}. Notes: {{user_prompt}}",
      draftContent:
        "Create a {{style}} hero image of {{product.name}} in {{product.attributes.color}}. Aspect ratio: {{aspect_ratio}}. Notes: {{user_prompt}}",
      updatedAt: nowIso(),
    },
    {
      id: "tmpl_2",
      name: "Lifestyle scene",
      version: "v1",
      publishedContent:
        "Generate a lifestyle scene featuring {{product.name}}. Plan highlights: {{product.planHighlights}}. Style: {{style}}. User prompt: {{user_prompt}}",
      draftContent:
        "Generate a lifestyle scene featuring {{product.name}}. Plan highlights: {{product.planHighlights}}. Style: {{style}}. User prompt: {{user_prompt}}",
      updatedAt: nowIso(),
    },
  ];

  const users: WorkflowUser[] = [
    {
      id: "user_1",
      email: "user@example.com",
      roles: ["user"],
    },
    {
      id: "user_2",
      email: "reviewer@example.com",
      roles: ["user", "reviewer"],
    },
    {
      id: "user_3",
      email: "admin@example.com",
      roles: ["user", "admin", "reviewer", "pii:read"],
    },
  ];

  return {
    users,
    sessionsByAccessToken: new Map(),
    refreshByToken: new Map(),
    products,
    templates,
    generationsById: new Map(),
    approvalsById: new Map(),
    annotationHistoryByGenerationId: new Map(),
  };
}

function getGlobalStore(): WorkflowStore {
  const g = globalThis as unknown as { __workflowStore?: WorkflowStore };
  if (!g.__workflowStore) {
    g.__workflowStore = createDefaultStore();
  }
  return g.__workflowStore;
}

export function resetWorkflowStore() {
  const g = globalThis as unknown as { __workflowStore?: WorkflowStore };
  g.__workflowStore = createDefaultStore();
}

export function getWorkflowStore() {
  return getGlobalStore();
}

export function issueSession(userId: string) {
  const store = getWorkflowStore();
  const accessToken = randomId("wf_at");
  const refreshToken = randomId("wf_rt");
  const csrfToken = randomId("wf_csrf");

  store.sessionsByAccessToken.set(accessToken, { userId, csrfToken });
  store.refreshByToken.set(refreshToken, { userId, accessToken });

  return { accessToken, refreshToken, csrfToken };
}

export function rotateAccessToken(refreshToken: string) {
  const store = getWorkflowStore();
  const refresh = store.refreshByToken.get(refreshToken);
  if (!refresh) return null;

  const { userId } = refresh;
  const { accessToken, csrfToken } = issueSession(userId);

  store.refreshByToken.set(refreshToken, { userId, accessToken });

  return { accessToken, csrfToken };
}

export function getUserByEmail(email: string) {
  const store = getWorkflowStore();
  return store.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

export function getUserById(userId: string) {
  const store = getWorkflowStore();
  return store.users.find((u) => u.id === userId);
}

export function getSessionByAccessToken(accessToken: string) {
  const store = getWorkflowStore();
  return store.sessionsByAccessToken.get(accessToken);
}

export function listProducts() {
  const store = getWorkflowStore();
  return store.products;
}

export function getProduct(productId: string) {
  const store = getWorkflowStore();
  return store.products.find((p) => p.id === productId) ?? null;
}

export function listTemplates() {
  const store = getWorkflowStore();
  return store.templates;
}

export function getTemplate(templateId: string) {
  const store = getWorkflowStore();
  return store.templates.find((t) => t.id === templateId) ?? null;
}

export function updateTemplateDraft(templateId: string, draftContent: string) {
  const store = getWorkflowStore();
  const template = store.templates.find((t) => t.id === templateId);
  if (!template) return null;

  template.draftContent = draftContent;
  template.updatedAt = nowIso();

  return template;
}

export function publishTemplate(templateId: string) {
  const store = getWorkflowStore();
  const template = store.templates.find((t) => t.id === templateId);
  if (!template) return null;

  template.publishedContent = template.draftContent;
  template.version = `v${parseInt(template.version.replace(/^v/, "")) + 1}`;
  template.updatedAt = nowIso();

  return template;
}

export function createGeneration(params: {
  productId: string;
  templateId: string;
  prompt: string;
  options: GenerationOptions;
}) {
  const store = getWorkflowStore();
  const id = randomId("gen");
  const createdAt = nowIso();

  const generation: GenerationRequest = {
    id,
    productId: params.productId,
    templateId: params.templateId,
    prompt: params.prompt,
    options: params.options,
    status: "queued",
    createdAt,
    updatedAt: createdAt,
    images: [],
  };

  store.generationsById.set(id, generation);

  const approval: ApprovalItem = {
    id: randomId("appr"),
    generationId: id,
    status: "pending",
    createdAt,
    updatedAt: createdAt,
    auditTrail: [],
  };

  store.approvalsById.set(approval.id, approval);

  scheduleGenerationProgress(id);

  return generation;
}

export function getGeneration(generationId: string) {
  const store = getWorkflowStore();
  return store.generationsById.get(generationId) ?? null;
}

export function regenerateGeneration(generationId: string) {
  const store = getWorkflowStore();
  const generation = store.generationsById.get(generationId);
  if (!generation) return null;

  generation.status = "queued";
  generation.updatedAt = nowIso();
  generation.images = [];
  generation.error = undefined;

  scheduleGenerationProgress(generationId);

  return generation;
}

export function createVariations(generationId: string, variations: number) {
  const store = getWorkflowStore();
  const generation = store.generationsById.get(generationId);
  if (!generation) return null;

  generation.options.variations = variations;
  generation.status = "queued";
  generation.updatedAt = nowIso();
  generation.images = [];
  generation.error = undefined;

  scheduleGenerationProgress(generationId);

  return generation;
}

function scheduleGenerationProgress(generationId: string) {
  const store = getWorkflowStore();

  setTimeout(() => {
    const gen = store.generationsById.get(generationId);
    if (!gen) return;
    if (gen.status !== "queued") return;

    gen.status = "processing";
    gen.updatedAt = nowIso();
  }, 600);

  setTimeout(() => {
    const gen = store.generationsById.get(generationId);
    if (!gen) return;
    if (gen.status !== "processing") return;

    const base = `Generation ${generationId.slice(0, 8)}`;
    const images = Array.from({ length: gen.options.variations }).map((_, i) => {
      const label = `${base} #${i + 1}`;
      const bg = i % 2 === 0 ? "#0ea5e9" : "#22c55e";
      const url = svgDataUrl(label, bg);
      return {
        id: randomId("img"),
        url,
        fullUrl: url,
      };
    });

    gen.status = "completed";
    gen.images = images;
    gen.updatedAt = nowIso();
  }, 1600);
}

export function listApprovals() {
  const store = getWorkflowStore();
  return Array.from(store.approvalsById.values()).sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt)
  );
}

export function getApproval(approvalId: string) {
  const store = getWorkflowStore();
  return store.approvalsById.get(approvalId) ?? null;
}

export function updateApproval(params: {
  approvalId: string;
  status: "approved" | "rejected";
  actorEmail: string;
  comment?: string;
}) {
  const store = getWorkflowStore();
  const approval = store.approvalsById.get(params.approvalId);
  if (!approval) return null;

  approval.status = params.status;
  approval.updatedAt = nowIso();
  approval.auditTrail.unshift({
    id: randomId("audit"),
    createdAt: nowIso(),
    actorEmail: params.actorEmail,
    action: params.status === "approved" ? "approve" : "reject",
    comment: params.comment,
  });

  return approval;
}

export function listAnnotationHistory(generationId: string) {
  const store = getWorkflowStore();
  return store.annotationHistoryByGenerationId.get(generationId) ?? [];
}

export function saveAnnotation(params: {
  generationId: string;
  payload: AnnotationPayload;
}) {
  const store = getWorkflowStore();
  const entry: AnnotationHistoryEntry = {
    id: randomId("ann"),
    createdAt: nowIso(),
    imageId: params.payload.imageId,
    shapes: params.payload.shapes,
  };

  const existing = store.annotationHistoryByGenerationId.get(params.generationId) ??
    [];
  store.annotationHistoryByGenerationId.set(params.generationId, [
    entry,
    ...existing,
  ]);

  return entry;
}

export function computeMetrics() {
  const store = getWorkflowStore();
  const completed = Array.from(store.generationsById.values()).filter(
    (g) => g.status === "completed"
  );

  const costPerGeneration = 0.75;
  const budgetTotal = 50;
  const budgetUsed = completed.length * costPerGeneration;
  const usedRatio = Math.min(budgetUsed / budgetTotal, 1);

  return {
    budgetTotal,
    budgetUsed,
    usedRatio,
    completedGenerations: completed.length,
    pendingApprovals: Array.from(store.approvalsById.values()).filter(
      (a) => a.status === "pending"
    ).length,
  };
}
