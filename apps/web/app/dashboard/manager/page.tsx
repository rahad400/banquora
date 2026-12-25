import type { Metadata } from "next"
import { ManagerOverview } from "@/components/dashboard/manager/ManagerOverview"

export const metadata: Metadata = {
  title: "Manager Overview | BANQUORA",
}

export default function ManagerDashboardPage() {
  return <ManagerOverview />
}
