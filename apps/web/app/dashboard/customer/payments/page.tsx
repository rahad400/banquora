import type { Metadata } from "next"
import { Suspense } from "react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { CustomerPaymentsView } from "@/components/dashboard/customer/CustomerPaymentsView"

export const metadata: Metadata = {
  title: "Payments | BANQUORA",
}

// Dynamic payments: Completed booking-e Pay Now, paid history,
// ar Secure Checkout theke fire ashle session verify.
export default function CustomerPaymentsPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Payments"
        description="Payments open only after an event is Completed. No advance, no partial payment."
      />
      <Suspense
        fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}
      >
        <CustomerPaymentsView />
      </Suspense>
    </div>
  )
}
