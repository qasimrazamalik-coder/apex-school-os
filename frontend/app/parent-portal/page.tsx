import { AppShell } from "@/components/AppShell";
import { PortalPage } from "@/components/PortalPage";

export default function ParentPortal() {
  return <AppShell title="Parent Portal" subtitle="Child progress, notices, fee dues, and messages"><PortalPage role="parent" /></AppShell>;
}
