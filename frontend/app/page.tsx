import { DashboardClient } from "@/components/DashboardClient";
import { getDashboard } from "@/lib/api";

export default async function Home() {
  const data = await getDashboard();
  return <DashboardClient data={data} />;
}
