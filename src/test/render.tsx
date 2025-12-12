import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { WorkflowAuthProvider } from "@/components/workflow/auth-provider";

export function renderWithWorkflowProviders(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        refetchOnWindowFocus: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <WorkflowAuthProvider>{ui}</WorkflowAuthProvider>
    </QueryClientProvider>
  );
}
