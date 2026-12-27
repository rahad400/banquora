import type { Metadata } from "next"
import { ManagerServicesView } from "@/components/dashboard/manager/ManagerServicesView"

export const metadata: Metadata = {
  title: "My Catering Services | BANQUORA",
}

export default function ManagerServicesPage() {
  return <ManagerServicesView />
}
