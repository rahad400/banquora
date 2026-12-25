import type { Metadata } from "next"
import { ClipboardList } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { EmptyState } from "@/components/dashboard/EmptyState"

export const metadata: Metadata = {
  title: "Booking Requests | BANQUORA",
}

// Table shell with an honest empty state.
// When the server API is ready, replace the empty row with real rows.
// Rule: max 2 visible action buttons per row, the rest go in a "..." menu.
export default function ManagerBookingRequestsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Booking Requests"
        description="New customer requests arrive here. Accept a request to confirm the event."
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Customer</th>
                <th className="px-5 py-3 font-semibold">Package</th>
                <th className="px-5 py-3 font-semibold">Event Date</th>
                <th className="px-5 py-3 font-semibold">Guests</th>
                <th className="px-5 py-3 font-semibold">Total (USD)</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={7} className="p-4">
                  <EmptyState
                    icon={ClipboardList}
                    title="No booking requests yet"
                    description="When a customer requests one of your packages, the request will appear here for you to accept or decline."
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
