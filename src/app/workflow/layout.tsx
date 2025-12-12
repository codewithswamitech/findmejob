import { WorkflowProviders } from "@/components/workflow/workflow-providers";

export default function WorkflowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <WorkflowProviders>{children}</WorkflowProviders>;
}
