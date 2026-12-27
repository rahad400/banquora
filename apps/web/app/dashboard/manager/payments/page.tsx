import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { ManagerPaymentsView } from "@/components/dashboard/manager/ManagerPaymentsView"

export const metadata: Metadata = {
  title: "Revenue & Payments | BANQUORA",
}

// Dynamic revenue: real server payment + awaiting total.
export default function ManagerPaymentsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Revenue & Payments"
        description="You get paid in full after each event is completed. No advance, no partial payment."
      />
      <ManagerPaymentsView />
    </div>
  )
}
