import type { Metadata } from "next"
import { Wallet } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "Revenue & Payments | BANQUORA",
}

// Honest zero stats until real payments exist.
// BANQUORA rule: customers pay in full only AFTER the event is completed.
const STATS = [
  { label: "Total Revenue", value: "$0" },
  { label: "Pending Payment", value: "$0" },
  { label: "Completed Events", value: "0" },
  { label: "Paid Bookings", value: "0" },
]

export default function ManagerPaymentsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Revenue & Payments"
        description="You get paid in full after each event is completed. No advance, no partial payment."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {stat.label}
            </p>
            <p className="mt-2 font-serif text-3xl font-bold text-foreground">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <TableShell
        icon={Wallet}
        columns={["Booking", "Customer", "Event Date", "Amount (USD)", "Payment Status"]}
        emptyTitle="No payments yet"
        emptyDescription="After you complete an event and the customer pays, the payment will appear here."
      />
    </div>
  )
}
