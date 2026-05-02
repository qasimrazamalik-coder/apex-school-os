import { AppShell } from "@/components/AppShell";
import { WorkflowTools } from "@/components/WorkflowTools";

export default function WorkflowsPage() {
  return (
    <AppShell title="Workflows" subtitle="Bulk attendance, monthly invoices, and exam marks">
      <WorkflowTools />
    </AppShell>
  );
}
