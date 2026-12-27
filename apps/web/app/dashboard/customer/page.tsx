import type { Metadata } from "next"
import { CustomerOverviewView } from "@/components/dashboard/customer/CustomerOverviewView"

export const metadata: Metadata = {
  title: "Customer Dashboard | BANQUORA",
}

export default function CustomerDashboardPage() {
  return <CustomerOverviewView />
}
