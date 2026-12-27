import type { Metadata } from "next"
import { Suspense } from "react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { PaymentSuccessView } from "@/components/dashboard/customer/PaymentSuccessView"

export const metadata: Metadata = {
  title: "Payment Successful | BANQUORA",
}

// Secure Checkout success_url ekhane pathay ?session_id= shoho.
// Page age server verify kore, tarpor customer/BK/package/total/email dekhay.
export default function PaymentSuccessPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Payment Success"
        description="Your payment confirmation and receipt details."
      />
      <Suspense
        fallback={<div className="mx-auto h-96 max-w-xl animate-pulse rounded-3xl bg-muted" />}
      >
        <PaymentSuccessView />
      </Suspense>
    </div>
  )
}
