import type { GenerationOptions, WorkflowProduct } from "@/lib/workflow/types";

export type PlaceholderValueMap = Record<string, string>;

const PLACEHOLDER_RE = /\{\{\s*([^}]+?)\s*\}\}/g;

export function extractPlaceholders(template: string) {
  const placeholders = new Set<string>();
  for (const match of template.matchAll(PLACEHOLDER_RE)) {
    placeholders.add(match[1] ?? "");
  }
  return Array.from(placeholders.values()).filter(Boolean);
}

function stringifyValue(value: unknown): string {
  if (value == null) return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function buildPlaceholderMap(params: {
  product: WorkflowProduct;
  options: GenerationOptions;
  userPrompt: string;
}) {
  const { product, options, userPrompt } = params;

  const map: PlaceholderValueMap = {
    user_prompt: userPrompt,
    style: options.style,
    aspect_ratio: options.aspectRatio,

    "product.id": product.id,
    "product.name": product.name,
    "product.plan": product.plan,
    "product.planHighlights": product.planHighlights.join(", "),

    "product.customerName": product.customerName,
    "product.customerEmail": product.customerEmail,
    "product.customerPhone": product.customerPhone,
    "product.shippingAddress": product.shippingAddress,
  };

  for (const [key, value] of Object.entries(product.attributes)) {
    map[`product.attributes.${key}`] = stringifyValue(value);
  }

  return map;
}

const escapeRegExp = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function mergeTemplate(params: {
  template: string;
  values: PlaceholderValueMap;
}) {
  const placeholders = extractPlaceholders(params.template);
  const missing = placeholders.filter((p) => !(p in params.values));
  const optionalEmptyAllowed = new Set(["user_prompt"]);

  const empty = placeholders.filter(
    (p) =>
      p in params.values &&
      !String(params.values[p]).trim() &&
      !optionalEmptyAllowed.has(p)
  );

  let merged = params.template;
  for (const key of placeholders) {
    const value = params.values[key] ?? "";
    const re = new RegExp(`\\{\\{\\s*${escapeRegExp(key)}\\s*\\}\\}`, "g");
    merged = merged.replace(re, value);
  }

  return {
    merged,
    placeholders,
    missing,
    empty,
  };
}
