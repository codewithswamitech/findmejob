import { RequireWorkflowAuth } from "@/components/workflow/require-auth";
import { WorkflowShell } from "@/components/workflow/shell";

export default function WorkflowAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireWorkflowAuth>
      <WorkflowShell>{children}</WorkflowShell>
    </RequireWorkflowAuth>
  );
}
