"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { PromptBuilderForm } from "@/components/workflow/prompt-builder-form";
import { createGeneration, fetchProducts, fetchTemplates } from "@/lib/workflow/queries";

export default function PromptPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId");

  const productsQuery = useQuery({
    queryKey: ["workflow", "products"],
    queryFn: fetchProducts,
  });

  const templatesQuery = useQuery({
    queryKey: ["workflow", "templates"],
    queryFn: fetchTemplates,
  });

  const product =
    productsQuery.data?.products.find((p) => p.id === productId) ?? null;

  if (!productId) {
    return (
      <Card>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Choose a product
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Go back to <Link href="/workflow/products">products</Link> to select a
          product.
        </p>
      </Card>
    );
  }

  if (productsQuery.isLoading || templatesQuery.isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
        <Spinner />
        Loading…
      </div>
    );
  }

  if (!product || templatesQuery.isError || productsQuery.isError) {
    return (
      <Card>
        <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
          Unable to load prompt builder
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
          Please try again or return to the product list.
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
    <PromptBuilderForm
      product={product}
      templates={templatesQuery.data.templates}
      onSubmit={async ({ templateId, userPrompt, options }) => {
        const res = await createGeneration({
          productId: product.id,
          templateId,
          userPrompt,
          options,
        });
        router.push(`/workflow/workspace/${res.generation.id}`);
      }}
    />
  );
}
