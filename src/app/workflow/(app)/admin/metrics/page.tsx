"use client";

import { useQuery } from "@tanstack/react-query";
import { RoleGuard } from "@/components/workflow/role-guard";
import { Card } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import { fetchMetrics } from "@/lib/workflow/queries";

function formatUsd(value: number) {
  return `$${value.toFixed(2)}`;
}

export default function MetricsPage() {
  const metricsQuery = useQuery({
    queryKey: ["workflow", "metrics"],
    queryFn: fetchMetrics,
    refetchInterval: 5000,
  });

  const metrics = metricsQuery.data;
  const usedRatio = metrics?.usedRatio ?? 0;

  const alertType =
    usedRatio >= 0.95 ? "critical" : usedRatio >= 0.8 ? "warning" : null;

  return (
    <RoleGuard required="admin">
      <div className="space-y-4">
        <Card>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Cost & usage
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Live metrics from /metrics with budget alerts.
          </p>
        </Card>

        {metricsQuery.isLoading ? (
          <Card>
            <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
              <Spinner />
              Loading metrics…
            </div>
          </Card>
        ) : metricsQuery.isError || !metrics ? (
          <Card>
            <div role="alert" className="text-sm text-red-700">
              Failed to load metrics
            </div>
          </Card>
        ) : (
          <>
            {alertType && (
              <Alert
                className={
                  alertType === "critical"
                    ? "border-red-200 bg-red-50 text-red-900 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-200"
                    : undefined
                }
              >
                {alertType === "critical"
                  ? "Budget almost exhausted. Consider throttling or pausing generation."
                  : "Budget nearing limit. Monitor usage closely."}
              </Alert>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Budget used
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                  {formatUsd(metrics.budgetUsed)}
                </div>
              </Card>
              <Card>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Budget total
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                  {formatUsd(metrics.budgetTotal)}
                </div>
              </Card>
              <Card>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Completed generations
                </div>
                <div className="mt-1 text-2xl font-semibold text-gray-900 dark:text-white">
                  {metrics.completedGenerations}
                </div>
              </Card>
            </div>

            <Card>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                Budget usage
              </h2>
              <div className="mt-3 rounded-md border border-gray-200 bg-white p-3 dark:border-gray-800 dark:bg-gray-950">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-700 dark:text-gray-200">
                    Used: {(usedRatio * 100).toFixed(0)}%
                  </span>
                  <span className="text-gray-500 dark:text-gray-400">
                    Pending approvals: {metrics.pendingApprovals}
                  </span>
                </div>
                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-900">
                  <div
                    className={`h-full ${
                      usedRatio >= 0.95
                        ? "bg-red-600"
                        : usedRatio >= 0.8
                          ? "bg-yellow-500"
                          : "bg-green-600"
                    }`}
                    style={{ width: `${Math.min(usedRatio * 100, 100)}%` }}
                    aria-label="Budget usage bar"
                  />
                </div>
              </div>
            </Card>
          </>
        )}
      </div>
    </RoleGuard>
  );
}
