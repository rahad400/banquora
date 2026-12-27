import type { Metadata } from "next"
import { Suspense } from "react"
import { CustomerPaymentsView } from "@/components/dashboard/customer/CustomerPaymentsView"

export const metadata: Metadata = {
  title: "Payments | BANQUORA",
}

// Figma layout: header + KPI + Ready banner + history table,
// sob CustomerPaymentsView-te real data diye.
export default function CustomerPaymentsPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}
    >
      <CustomerPaymentsView />
    </Suspense>
  )
}
