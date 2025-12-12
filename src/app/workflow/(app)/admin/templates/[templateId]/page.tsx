import { TemplateEditorClient } from "@/components/workflow/template-editor-client";

export default function TemplateEditorPage({
  params,
}: {
  params: { templateId: string };
}) {
  return <TemplateEditorClient templateId={params.templateId} />;
}
