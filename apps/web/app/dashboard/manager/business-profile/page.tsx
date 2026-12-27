import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { BusinessProfileForm } from "@/components/dashboard/manager/BusinessProfileForm"

export const metadata: Metadata = {
  title: "Business Profile | BANQUORA",
}

// Manager-er catering business profile. Personal account alada page-e:
// /dashboard/manager/profile
export default function ManagerBusinessProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Identity"
        title="Business Profile"
        description="Manage your public catering brand details, kitchen address, and contact information shown to customers on BANQUORA."
      />
      <BusinessProfileForm />
    </div>
  )
}
