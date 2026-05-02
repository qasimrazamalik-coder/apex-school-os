import { AppShell } from "@/components/AppShell";
import { PortalPage } from "@/components/PortalPage";

export default function AdminPortal() {
  return <AppShell title="Admin Portal" subtitle="Operations, risk, finance, and school-wide control"><PortalPage role="admin" /></AppShell>;
}
