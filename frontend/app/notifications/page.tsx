import { AppShell } from "@/components/AppShell";
import { ModulePage } from "@/components/ModulePage";
import { moduleConfigs } from "@/lib/modules";

export default function NotificationsPage() {
  const config = moduleConfigs.notifications;
  return <AppShell title={config.title} subtitle={config.subtitle}><ModulePage config={config} /></AppShell>;
}
