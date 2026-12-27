import type { Metadata } from "next"
import { CalendarCheck } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "All Bookings | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function AdminBookingsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Admin Portal"
        title="All Bookings"
        description="Every booking on the platform, from Pending to Completed."
      />
      <TableShell
        icon={CalendarCheck}
        columns={["Booking", "Customer", "Package", "Manager", "Event Date", "Guests", "Total (USD)", "Status", "Action"]}
        emptyTitle="No bookings yet"
        emptyDescription="Bookings will appear here when customers start booking packages."
      />
    </div>
  )
}
