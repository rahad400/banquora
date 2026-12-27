import type { Metadata } from "next"
import { ManagerProfileForm } from "@/components/dashboard/manager/ManagerProfileForm"

export const metadata: Metadata = {
  title: "Manager Profile | BANQUORA",
}

// Manager-er personal profile — Figma Admin Profile layout, manager version.
// Business info alada page-e: /dashboard/manager/business-profile
export default function ManagerProfilePage() {
  return <ManagerProfileForm />
}
