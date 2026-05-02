import { AppShell } from "@/components/AppShell";
import { ModulePage } from "@/components/ModulePage";
import { moduleConfigs } from "@/lib/modules";

export default function TimetablePage() {
  const config = moduleConfigs.timetable;
  return <AppShell title={config.title} subtitle={config.subtitle}><ModulePage config={config} /></AppShell>;
}
