import type { Metadata } from "next"
import { Receipt } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "Transactions | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function AdminTransactionsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Admin Portal"
        title="Transactions"
        description="Payments collected after event completion. No advance payment on BANQUORA."
      />
      <TableShell
        icon={Receipt}
        columns={["Transaction", "Booking", "Customer", "Amount (USD)", "Method", "Status", "Date"]}
        emptyTitle="No transactions yet"
        emptyDescription="Completed-event payments will appear here."
      />
    </div>
  )
}
