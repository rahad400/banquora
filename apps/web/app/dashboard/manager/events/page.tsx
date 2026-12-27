import type { Metadata } from "next"
import { CalendarCheck } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "Confirmed Events | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function ManagerEventsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Confirmed Events"
        description="Accepted bookings you are preparing for, in event-date order."
      />
      <TableShell
        icon={CalendarCheck}
        columns={["Customer", "Package", "Event Date", "Guests", "Total (USD)", "Payment", "Action"]}
        emptyTitle="No confirmed events yet"
        emptyDescription="Accept a booking request and the event will appear here."
      />
    </div>
  )
}
