"use client"

// Purono /payment-success link ashle asol success page-e pathiye dao.
// session_id shoho jabe, jeno payment verify hote pare, 404 na ashe.

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"

export function PaymentSuccessRedirect() {
  const router = useRouter()
  const searchParams = useSearchParams()

  React.useEffect(() => {
    const sessionId = searchParams.get("session_id")
    const target = sessionId
      ? "/dashboard/customer/payments/success?session_id=" +
        encodeURIComponent(sessionId)
      : "/dashboard/customer/payments"
    router.replace(target)
  }, [router, searchParams])

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center">
      <h1 className="font-serif text-2xl font-bold">Payment Success</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Taking you to your payment confirmation…
      </p>
    </div>
  )
}
