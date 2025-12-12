"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo } from "react";
import { useWorkflowAuth } from "@/components/workflow/auth-provider";
import type { WorkflowRole } from "@/lib/workflow/types";

type NavItem = {
  name: string;
  href: string;
  roles?: WorkflowRole[];
};

export function WorkflowShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useWorkflowAuth();

  const items = useMemo<NavItem[]>(
    () => [
      { name: "Products", href: "/workflow/products" },
      { name: "Prompt", href: "/workflow/prompt" },
      { name: "Approvals", href: "/workflow/admin/approvals", roles: ["reviewer", "admin"] },
      { name: "Templates", href: "/workflow/admin/templates", roles: ["admin"] },
      { name: "Metrics", href: "/workflow/admin/metrics", roles: ["admin"] },
    ],
    []
  );

  const visibleItems = items.filter((item) => {
    if (!item.roles) return true;
    return item.roles.some((r) => user?.roles.includes(r));
  });

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-4">
            <Link
              href="/workflow/products"
              className="text-base font-semibold text-gray-900 dark:text-white"
            >
              Workflow
            </Link>
            <nav className="hidden gap-3 sm:flex" aria-label="Primary">
              {visibleItems.map((item) => {
                const active = pathname?.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-md px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
                      active
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300"
                        : "text-gray-700 hover:bg-gray-50 hover:text-blue-700 dark:text-gray-300 dark:hover:bg-gray-800"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            {user?.email && (
              <span className="hidden text-sm text-gray-600 dark:text-gray-300 sm:inline">
                {user.email}
              </span>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                router.replace("/workflow/login");
              }}
              className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 bg-gray-50 p-4 dark:bg-gray-950">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
