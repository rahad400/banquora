import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { ManagerProfileForm } from "@/components/dashboard/manager/ManagerProfileForm"

export const metadata: Metadata = {
  title: "Profile | BANQUORA",
}

// Manager-er personal profile. Business info alada page-e:
// /dashboard/manager/business-profile
export default function ManagerProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Profile"
        description="Your personal account details for the partner portal."
      />
      <ManagerProfileForm />
    </div>
  )
}
