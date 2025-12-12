import { WorkspaceClient } from "@/components/workflow/workspace-client";

export default function WorkspacePage({
  params,
}: {
  params: { requestId: string };
}) {
  return <WorkspaceClient generationId={params.requestId} />;
}
