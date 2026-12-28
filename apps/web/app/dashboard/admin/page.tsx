import type { Metadata } from "next"
import { AdminOverviewView } from "@/components/dashboard/admin/AdminOverviewView"

export const metadata: Metadata = {
  title: "Admin Dashboard | BANQUORA",
}

// Figma frame 27: Admin Dashboard Overview, real admin API data diye.
export default function AdminDashboardPage() {
  return <AdminOverviewView />
}
