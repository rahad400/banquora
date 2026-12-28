import type { Metadata } from "next"
import { Suspense } from "react"
import { ManagerPaymentsView } from "@/components/dashboard/manager/ManagerPaymentsView"

export const metadata: Metadata = {
  title: "Revenue & Payments | BANQUORA",
}

// Dynamic revenue: real server payment + awaiting total.
// Search/tab query params-er jonno Suspense lagbe.
export default function ManagerPaymentsPage() {
  return (
    <Suspense
      fallback={<div className="h-80 animate-pulse rounded-2xl bg-muted" />}
    >
      <ManagerPaymentsView />
    </Suspense>
  )
}
