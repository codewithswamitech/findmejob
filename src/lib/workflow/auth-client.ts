import { workflowFetch } from "@/lib/workflow/api-client";
import type { WorkflowUser } from "@/lib/workflow/types";

export async function workflowLogin(email: string, password: string) {
  return workflowFetch<{ user: WorkflowUser }>("/api/workflow/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
}

export async function workflowLogout() {
  return workflowFetch<{ success: true }>("/api/workflow/auth/logout", {
    method: "POST",
  });
}

export async function workflowMe() {
  return workflowFetch<{ user: WorkflowUser }>("/api/workflow/auth/me", {
    method: "GET",
  });
}
