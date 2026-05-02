import { AppShell } from "@/components/AppShell";
import { PortalPage } from "@/components/PortalPage";

export default function StudentPortal() {
  return <AppShell title="Student Portal" subtitle="Attendance, assignments, results, and notices"><PortalPage role="student" /></AppShell>;
}
