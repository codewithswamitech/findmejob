import { useQuery } from "@tanstack/react-query";

import { Card } from "../components/ui/Card";
import { getHealthz } from "../lib/api";

export function HomePage() {
  const { data, isPending, error } = useQuery({
    queryKey: ["healthz"],
    queryFn: getHealthz,
    refetchInterval: 10_000,
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Local dev status</h1>

      <Card>
        <div className="space-y-2">
          <div className="text-sm font-medium">Backend</div>
          {isPending ? (
            <div className="text-sm text-slate-500">Checking /healthz…</div>
          ) : error ? (
            <div className="text-sm text-red-700">
              {error instanceof Error ? error.message : "Health check failed"}
            </div>
          ) : (
            <div className="text-sm">
              <span className="text-slate-500">Status:</span> {data?.status}
            </div>
          )}
        </div>
      </Card>

      <div className="text-sm text-slate-500">
        This is a scaffolded Vite + React app with React Router and React Query.
      </div>
    </div>
  );
}
