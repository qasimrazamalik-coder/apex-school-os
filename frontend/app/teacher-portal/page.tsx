import { AppShell } from "@/components/AppShell";
import { PortalPage } from "@/components/PortalPage";

export default function TeacherPortal() {
  return <AppShell title="Teacher Portal" subtitle="Classes, exams, assignments, and parent communication"><PortalPage role="teacher" /></AppShell>;
}
