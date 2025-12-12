"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { RoleGuard } from "@/components/workflow/role-guard";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Table } from "@/components/ui/table";
import { fetchTemplates } from "@/lib/workflow/queries";

export default function TemplatesPage() {
  const templatesQuery = useQuery({
    queryKey: ["workflow", "templates"],
    queryFn: fetchTemplates,
  });

  return (
    <RoleGuard required="admin">
      <Card>
        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
          Template editor
        </h1>
        <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
          Edit templates, review diffs, validate placeholders, and publish.
        </p>

        <div className="mt-4 overflow-x-auto">
          {templatesQuery.isLoading ? (
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
              <Spinner />
              Loading templates…
            </div>
          ) : templatesQuery.isError ? (
            <div role="alert" className="text-sm text-red-700">
              Failed to load templates
            </div>
          ) : (
            <Table>
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800">
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Name
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Version
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Updated
                  </th>
                  <th className="px-3 py-2 font-medium text-gray-600 dark:text-gray-300">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {templatesQuery.data.templates.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-gray-100 dark:border-gray-900"
                  >
                    <td className="px-3 py-3 font-medium text-gray-900 dark:text-white">
                      {t.name}
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-700 dark:text-gray-200">
                      {t.version}
                    </td>
                    <td className="px-3 py-3 text-sm text-gray-700 dark:text-gray-200">
                      {new Date(t.updatedAt).toLocaleString()}
                    </td>
                    <td className="px-3 py-3">
                      <Link
                        href={`/workflow/admin/templates/${t.id}`}
                        className="text-sm font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>
      </Card>
    </RoleGuard>
  );
}
