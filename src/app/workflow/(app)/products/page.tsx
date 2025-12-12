"use client";

import { useMemo, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useWorkflowAuth } from "@/components/workflow/auth-provider";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { fetchProducts } from "@/lib/workflow/queries";
import type { WorkflowProduct } from "@/lib/workflow/types";
import { maskEmail, maskPhone, maskText } from "@/lib/workflow/mask";

export default function ProductsPage() {
  const { hasRole } = useWorkflowAuth();
  const canRevealPii = hasRole("pii:read") || hasRole("admin");

  const productsQuery = useQuery({
    queryKey: ["workflow", "products"],
    queryFn: fetchProducts,
  });

  const [query, setQuery] = useState("");
  const [plan, setPlan] = useState<string>("all");
  const [revealPii, setRevealPii] = useState(false);

  const [drawerProduct, setDrawerProduct] = useState<WorkflowProduct | null>(
    null
  );
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (drawerProduct) {
      closeBtnRef.current?.focus();
    }
  }, [drawerProduct]);

  const products = productsQuery.data?.products ?? [];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => (plan === "all" ? true : p.plan === plan))
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q) ||
          p.plan.toLowerCase().includes(q)
        );
      });
  }, [plan, products, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Select a product
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Search and review product details. PII is masked by default.
          </p>
        </div>

        {canRevealPii && (
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
            <input
              type="checkbox"
              checked={revealPii}
              onChange={(e) => setRevealPii(e.target.checked)}
            />
            Reveal PII
          </label>
        )}
      </div>

      <Card>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="search"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Search
            </label>
            <Input
              id="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, id, plan"
              className="mt-1"
            />
          </div>
          <div>
            <label
              htmlFor="plan"
              className="block text-sm font-medium text-gray-700 dark:text-gray-200"
            >
              Plan
            </label>
            <Select
              id="plan"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              className="mt-1"
            >
              <option value="all">All</option>
              <option value="Basic">Basic</option>
              <option value="Pro">Pro</option>
              <option value="Enterprise">Enterprise</option>
            </Select>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          {productsQuery.isLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <Spinner />
              Loading products…
            </div>
          ) : productsQuery.isError ? (
            <div role="alert" className="text-sm text-red-700">
              Failed to load products
            </div>
          ) : (
            <Table>
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Product
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Plan
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Customer
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => {
                  const email = revealPii ? p.customerEmail : maskEmail(p.customerEmail);
                  const name = revealPii ? p.customerName : maskText(p.customerName);
                  const phone = revealPii ? p.customerPhone : maskPhone(p.customerPhone);

                  return (
                    <tr
                      key={p.id}
                      className="border-b border-gray-100 hover:bg-gray-50 dark:border-gray-900 dark:hover:bg-gray-900"
                    >
                      <td className="px-3 py-3">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {p.name}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {p.id}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <Badge>{p.plan}</Badge>
                      </td>
                      <td className="px-3 py-3">
                        <div className="text-gray-900 dark:text-white">{name}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {email} · {phone}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/workflow/prompt?productId=${encodeURIComponent(
                              p.id
                            )}`}
                            className="rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
                          >
                            Select
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDrawerProduct(p)}
                            className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-6 text-center text-sm text-gray-600 dark:text-gray-300"
                    >
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </Table>
          )}
        </div>
      </Card>

      {drawerProduct && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Product details"
          className="fixed inset-0 z-50 flex justify-end bg-black/30 p-2"
          onKeyDown={(e) => {
            if (e.key === "Escape") setDrawerProduct(null);
          }}
        >
          <div className="h-full w-full max-w-md overflow-y-auto rounded-lg bg-white p-4 shadow-lg dark:bg-gray-900">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {drawerProduct.name}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {drawerProduct.id}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => setDrawerProduct(null)}
                className="rounded-md border border-gray-300 bg-white px-2 py-1 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-800"
              >
                Close
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Plan highlights
                </h3>
                <ul className="mt-2 list-disc pl-5 text-sm text-gray-700 dark:text-gray-200">
                  {drawerProduct.planHighlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Attributes
                </h3>
                <dl className="mt-2 space-y-1 text-sm">
                  {Object.entries(drawerProduct.attributes).map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-4">
                      <dt className="text-gray-600 dark:text-gray-300">{k}</dt>
                      <dd className="font-medium text-gray-900 dark:text-white">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                  Customer (masked)
                </h3>
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-gray-600 dark:text-gray-300">Name</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">
                      {revealPii && canRevealPii
                        ? drawerProduct.customerName
                        : maskText(drawerProduct.customerName)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-gray-600 dark:text-gray-300">Email</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">
                      {revealPii && canRevealPii
                        ? drawerProduct.customerEmail
                        : maskEmail(drawerProduct.customerEmail)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-gray-600 dark:text-gray-300">Phone</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">
                      {revealPii && canRevealPii
                        ? drawerProduct.customerPhone
                        : maskPhone(drawerProduct.customerPhone)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-gray-600 dark:text-gray-300">Address</dt>
                    <dd className="font-medium text-gray-900 dark:text-white">
                      {revealPii && canRevealPii
                        ? drawerProduct.shippingAddress
                        : maskText(drawerProduct.shippingAddress)}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="pt-2">
                <Link
                  href={`/workflow/prompt?productId=${encodeURIComponent(
                    drawerProduct.id
                  )}`}
                  className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Use this product
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
