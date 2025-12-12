import { type PropsWithChildren } from "react";
import { WorkflowQueryProvider } from "@/components/workflow/query-provider";
import { WorkflowAuthProvider } from "@/components/workflow/auth-provider";

export function WorkflowProviders({ children }: PropsWithChildren) {
  return (
    <WorkflowQueryProvider>
      <WorkflowAuthProvider>{children}</WorkflowAuthProvider>
    </WorkflowQueryProvider>
  );
}
