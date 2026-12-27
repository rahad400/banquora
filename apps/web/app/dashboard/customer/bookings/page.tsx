import type { Metadata } from "next"
import { CalendarCheck } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { EmptyState } from "@/components/dashboard/EmptyState"

export const metadata: Metadata = {
  title: "My Bookings | BANQUORA",
}

// Table shell with an honest empty state.
// When the server API is ready, replace the empty row with real rows.
// Rule: max 2 visible action buttons per row, the rest go in a "..." menu.
export default function CustomerBookingsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="My Bookings"
        description="Track your events from Pending to Completed. Pay only after your event is completed — no advance payment."
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Package</th>
                <th className="px-5 py-3 font-semibold">Event Date</th>
                <th className="px-5 py-3 font-semibold">Guests</th>
                <th className="px-5 py-3 font-semibold">Total (USD)</th>
                <th className="px-5 py-3 font-semibold">Stage</th>
                <th className="px-5 py-3 font-semibold">Payment</th>
                <th className="px-5 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={7} className="p-4">
                  <EmptyState
                    icon={CalendarCheck}
                    title="No bookings yet"
                    description="When you book a catering package, it will appear here with its stage and payment status."
          actionLabel="Explore Catering Services"
          actionHref="/packages"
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
