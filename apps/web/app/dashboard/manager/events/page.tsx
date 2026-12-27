import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { ManagerEventsView } from "@/components/dashboard/manager/ManagerEventsView"

export const metadata: Metadata = {
  title: "Confirmed Events | BANQUORA",
}

// Dynamic confirmed events: ekhan thekei stage update hoy,
// Completed dile customer Pay korte parbe.
export default function ManagerEventsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Confirmed Events"
        description="Accepted bookings you are preparing for, in event-date order."
      />
      <ManagerEventsView />
    </div>
  )
}
