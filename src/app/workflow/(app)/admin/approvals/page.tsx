"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RoleGuard } from "@/components/workflow/role-guard";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  approve,
  fetchApprovals,
  fetchAudit,
  fetchGeneration,
  reject,
} from "@/lib/workflow/queries";

function statusColor(status: string) {
  if (status === "approved") return "bg-green-50 text-green-900 dark:bg-green-900/20 dark:text-green-200";
  if (status === "rejected") return "bg-red-50 text-red-900 dark:bg-red-900/20 dark:text-red-200";
  return "bg-yellow-50 text-yellow-900 dark:bg-yellow-900/20 dark:text-yellow-200";
}

export default function ApprovalsPage() {
  const queryClient = useQueryClient();

  const approvalsQuery = useQuery({
    queryKey: ["workflow", "approvals"],
    queryFn: fetchApprovals,
    refetchInterval: 2000,
  });

  const approvals = approvalsQuery.data?.approvals ?? [];

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => approvals.find((a) => a.id === selectedId) ?? approvals[0] ?? null,
    [approvals, selectedId]
  );

  const auditQuery = useQuery({
    queryKey: ["workflow", "approvals", selected?.id, "audit"],
    queryFn: () => fetchAudit(selected!.id),
    enabled: Boolean(selected?.id),
    refetchInterval: 2000,
  });

  const generationQuery = useQuery({
    queryKey: ["workflow", "generation", selected?.generationId],
    queryFn: () => fetchGeneration(selected!.generationId),
    enabled: Boolean(selected?.generationId),
  });

  const [comment, setComment] = useState("");

  const approveMutation = useMutation({
    mutationFn: async () => approve(selected!.id, comment),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workflow", "approvals"] });
      await queryClient.invalidateQueries({
        queryKey: ["workflow", "approvals", selected!.id, "audit"],
      });
      setComment("");
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async () => reject(selected!.id, comment),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["workflow", "approvals"] });
      await queryClient.invalidateQueries({
        queryKey: ["workflow", "approvals", selected!.id, "audit"],
      });
      setComment("");
    },
  });

  return (
    <RoleGuard required={["reviewer", "admin"]}>
      <div className="space-y-4">
        <Card>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Approvals
          </h1>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
            Review the queue, approve or reject with comments, and see the audit
            trail.
          </p>
        </Card>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Queue
            </h2>

            {approvalsQuery.isLoading ? (
              <div className="mt-3 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                <Spinner />
                Loading approvals…
              </div>
            ) : approvals.length === 0 ? (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                No approvals pending.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {approvals.map((a) => {
                  const active = a.id === selected?.id;
                  return (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(a.id)}
                        className={`flex w-full items-center justify-between gap-3 rounded-md border px-3 py-2 text-left text-sm transition ${
                          active
                            ? "border-blue-500 bg-blue-50 dark:bg-blue-500/10"
                            : "border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-800 dark:bg-gray-950 dark:hover:bg-gray-900"
                        }`}
                      >
                        <span className="font-medium text-gray-900 dark:text-white">
                          {a.generationId.slice(0, 8)}
                        </span>
                        <Badge className={statusColor(a.status)}>{a.status}</Badge>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          <Card className="lg:col-span-2">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white">
              Details
            </h2>

            {!selected ? (
              <p className="mt-3 text-sm text-gray-600 dark:text-gray-300">
                Select an approval to review.
              </p>
            ) : (
              <div className="mt-3 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    Status: <span className="font-medium">{selected.status}</span>
                  </div>
                  <Badge className={statusColor(selected.status)}>
                    {selected.status}
                  </Badge>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Prompt
                  </h3>
                  {generationQuery.isLoading ? (
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                      <Spinner />
                      Loading generation…
                    </div>
                  ) : generationQuery.data ? (
                    <pre className="mt-2 whitespace-pre-wrap rounded-md bg-gray-50 p-3 text-xs text-gray-900 dark:bg-gray-950 dark:text-gray-100">
                      {generationQuery.data.generation.prompt}
                    </pre>
                  ) : (
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                      Generation not found.
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="comment"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-200"
                  >
                    Reviewer comment
                  </label>
                  <Input
                    id="comment"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Optional comment…"
                    className="mt-1"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button
                      type="button"
                      disabled={
                        approveMutation.isPending || selected.status !== "pending"
                      }
                      onClick={() => approveMutation.mutate()}
                    >
                      Approve
                    </Button>
                    <button
                      type="button"
                      disabled={
                        rejectMutation.isPending || selected.status !== "pending"
                      }
                      onClick={() => rejectMutation.mutate()}
                      className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:bg-gray-950 dark:text-gray-200 dark:hover:bg-gray-800"
                    >
                      Reject
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Audit trail
                  </h3>
                  {auditQuery.isLoading ? (
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                      <Spinner />
                      Loading audit…
                    </div>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {(auditQuery.data?.auditTrail ?? []).map((entry) => (
                        <li
                          key={entry.id}
                          className="rounded-md border border-gray-200 bg-white p-3 text-sm dark:border-gray-800 dark:bg-gray-950"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {entry.action}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {new Date(entry.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-gray-600 dark:text-gray-300">
                            {entry.actorEmail}
                          </div>
                          {entry.comment && (
                            <div className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                              {entry.comment}
                            </div>
                          )}
                        </li>
                      ))}
                      {(auditQuery.data?.auditTrail ?? []).length === 0 && (
                        <li className="text-sm text-gray-600 dark:text-gray-300">
                          No audit entries yet.
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </RoleGuard>
  );
}
