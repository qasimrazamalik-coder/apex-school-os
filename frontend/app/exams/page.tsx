import { AppShell } from "@/components/AppShell";
import { ModulePage } from "@/components/ModulePage";
import { moduleConfigs } from "@/lib/modules";

export default function ExamsPage() {
  const config = moduleConfigs.exams;
  return <AppShell title={config.title} subtitle={config.subtitle}><ModulePage config={config} /></AppShell>;
}
