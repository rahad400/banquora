import type { Metadata } from "next"
import { Users } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "Customers | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function AdminCustomersPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Admin Portal"
        title="Customers"
        description="Registered customers and their booking activity."
      />
      <TableShell
        icon={Users}
        columns={["Customer", "Email", "Bookings", "Joined", "Status", "Action"]}
        emptyTitle="No customers yet"
        emptyDescription="Customer accounts will appear here after they register."
      />
    </div>
  )
}
