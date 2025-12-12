type HealthzResponse = {
  status: string;
};

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.toString() ?? "http://localhost:8000";

export async function getHealthz(): Promise<HealthzResponse> {
  const res = await fetch(`${API_BASE_URL}/healthz`);

  if (!res.ok) {
    throw new Error(`Health check failed: ${res.status} ${res.statusText}`);
  }

  return (await res.json()) as HealthzResponse;
}
