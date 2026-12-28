import { Suspense } from "react"
import type { Metadata } from "next"
import { ManagerEventsView } from "@/components/dashboard/manager/ManagerEventsView"

export const metadata: Metadata = {
  title: "Confirmed Events | BANQUORA",
}

// Dynamic confirmed events: ekhan thekei stage update hoy,
// Completed dile customer Pay korte parbe.
export default function ManagerEventsPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}
    >
      <ManagerEventsView />
    </Suspense>
  )
}
