import type { Metadata } from "next"
import { ManagerPackagesView } from "@/components/dashboard/manager/ManagerPackagesView"

export const metadata: Metadata = {
  title: "My Catering Packages | BANQUORA",
}

export default function ManagerPackagesPage() {
  return <ManagerPackagesView />
}
