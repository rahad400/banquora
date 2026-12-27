import type { Metadata } from "next"
import { Suspense } from "react"
import { PaymentSuccessRedirect } from "@/components/dashboard/customer/PaymentSuccessRedirect"

export const metadata: Metadata = {
  title: "Payment Successful | BANQUORA",
}

// Alias route: purono payment link ekhane ashle success page-e redirect hoy.
export default function PaymentSuccessAliasPage() {
  return (
    <Suspense
      fallback={<div className="mx-auto h-96 max-w-xl animate-pulse rounded-3xl bg-muted" />}
    >
      <PaymentSuccessRedirect />
    </Suspense>
  )
}
