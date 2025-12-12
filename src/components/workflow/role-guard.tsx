"use client";

import type { PropsWithChildren } from "react";
import Link from "next/link";
import type { WorkflowRole } from "@/lib/workflow/types";
import { useWorkflowAuth } from "@/components/workflow/auth-provider";
import { Card } from "@/components/ui/card";

export function RoleGuard({
  required,
  children,
}: PropsWithChildren<{ required: WorkflowRole | WorkflowRole[] }>) {
  const { user } = useWorkflowAuth();
  const requiredRoles = Array.isArray(required) ? required : [required];

  const allowed = requiredRoles.some((r) => user?.roles.includes(r));

  if (!allowed) {
    return (
      <div className="mx-auto max-w-2xl">
        <Card>
          <h1 className="text-lg font-semibold">Not authorized</h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Your account does not have permission to view this page.
          </p>
          <div className="mt-4">
            <Link
              href="/workflow/products"
              className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              Return to products
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return children;
}
