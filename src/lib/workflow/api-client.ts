export class WorkflowApiError extends Error {
  status: number;
  details: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = "WorkflowApiError";
    this.status = status;
    this.details = details;
  }
}

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&")}=(.*?)(?:;|$)`)
  );
  return match ? decodeURIComponent(match[1] ?? "") : null;
}

async function parseJsonSafe(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return null;
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function workflowFetch<T>(
  path: string,
  init: RequestInit & { skipRefresh?: boolean } = {}
): Promise<T> {
  const url = path.startsWith("/") ? path : `/${path}`;
  const headers = new Headers(init.headers);

  if (!headers.has("accept")) {
    headers.set("accept", "application/json");
  }

  const method = (init.method ?? "GET").toUpperCase();
  const isUnsafe = method !== "GET" && method !== "HEAD";

  if (isUnsafe && !headers.has("x-csrf-token")) {
    const csrf = getCookie("wf_csrf");
    if (csrf) {
      headers.set("x-csrf-token", csrf);
    }
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && !init.skipRefresh) {
    const refreshRes = await fetch("/api/workflow/auth/refresh", {
      method: "POST",
      credentials: "include",
    });

    if (refreshRes.ok) {
      return workflowFetch<T>(path, { ...init, skipRefresh: true });
    }
  }

  if (!response.ok) {
    const body = await parseJsonSafe(response);
    const message =
      (body && typeof body === "object" && "error" in body &&
        typeof (body as { error?: unknown }).error === "string" &&
        (body as { error: string }).error) ||
      response.statusText ||
      "Request failed";

    throw new WorkflowApiError(message, response.status, body);
  }

  const data = (await response.json()) as T;
  return data;
}
