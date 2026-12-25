import type { Metadata } from "next"
import { CreditCard } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { EmptyState } from "@/components/dashboard/EmptyState"

export const metadata: Metadata = {
  title: "Payments | BANQUORA",
}

// Table shell with an honest empty state.
// When the server API is ready, replace the empty row with real rows.
// Rule: max 2 visible action buttons per row, the rest go in a "..." menu.
export default function CustomerPaymentsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Payments"
        description="Payments open only after an event is Completed. No advance, no partial payment."
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-5 py-3 font-semibold">Booking</th>
                <th className="px-5 py-3 font-semibold">Event Date</th>
                <th className="px-5 py-3 font-semibold">Amount (USD)</th>
                <th className="px-5 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="p-4">
                  <EmptyState
                    icon={CreditCard}
                    title="No payments yet"
                    description="After a completed event, its Secure Checkout payment and receipt will appear here."
          actionLabel="View My Bookings"
          actionHref="/dashboard/customer/bookings"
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
