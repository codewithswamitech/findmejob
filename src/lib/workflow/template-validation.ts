import { extractPlaceholders } from "@/lib/workflow/placeholders";

export function isAllowedPlaceholder(key: string) {
  if (key === "user_prompt") return true;
  if (key === "style") return true;
  if (key === "aspect_ratio") return true;

  if (key === "product.id") return true;
  if (key === "product.name") return true;
  if (key === "product.plan") return true;
  if (key === "product.planHighlights") return true;
  if (key === "product.customerName") return true;
  if (key === "product.customerEmail") return true;
  if (key === "product.customerPhone") return true;
  if (key === "product.shippingAddress") return true;

  if (key.startsWith("product.attributes.")) return true;

  return false;
}

export function validateTemplatePlaceholders(template: string) {
  const placeholders = extractPlaceholders(template);
  const invalid = placeholders.filter((p) => !isAllowedPlaceholder(p));
  return {
    placeholders,
    invalid,
  };
}
