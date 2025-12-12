import { NextResponse, type NextRequest } from "next/server";
import { createGeneration, getProduct, getTemplate } from "@/lib/workflow/store";
import { requireCsrf, requireUser } from "@/lib/workflow/server-auth";
import {
  buildPlaceholderMap,
  mergeTemplate,
} from "@/lib/workflow/placeholders";

export async function POST(request: NextRequest) {
  const auth = requireUser(request);
  if (auth.response) return auth.response;

  const csrfError = requireCsrf(request);
  if (csrfError) return csrfError;

  const body = (await request.json().catch(() => null)) as
    | {
        productId?: string;
        templateId?: string;
        userPrompt?: string;
        options?: {
          aspectRatio?: "1:1" | "4:3" | "16:9";
          style?: "Photoreal" | "Illustration" | "Minimal";
          variations?: number;
        };
      }
    | null;

  const productId = body?.productId ?? "";
  const templateId = body?.templateId ?? "";
  const userPrompt = body?.userPrompt ?? "";
  const options = {
    aspectRatio: body?.options?.aspectRatio ?? "1:1",
    style: body?.options?.style ?? "Photoreal",
    variations: Math.max(1, Math.min(6, Number(body?.options?.variations ?? 2))),
  };

  const product = getProduct(productId);
  const template = getTemplate(templateId);

  if (!product || !template) {
    return NextResponse.json(
      { error: "Invalid product or template" },
      { status: 400 }
    );
  }

  const values = buildPlaceholderMap({ product, options, userPrompt });
  const merged = mergeTemplate({ template: template.publishedContent, values });

  if (merged.missing.length > 0 || merged.empty.length > 0) {
    return NextResponse.json(
      {
        error: "Prompt validation failed",
        details: { missing: merged.missing, empty: merged.empty },
      },
      { status: 422 }
    );
  }

  const generation = createGeneration({
    productId,
    templateId,
    prompt: merged.merged,
    options,
  });

  return NextResponse.json({ generation });
}
