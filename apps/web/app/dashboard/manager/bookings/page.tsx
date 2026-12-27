import type { Metadata } from "next"
import { Suspense } from "react"
import { ManagerBookingsView } from "@/components/dashboard/manager/ManagerBookingsView"

export const metadata: Metadata = {
  title: "Booking Requests | BANQUORA",
}

export default function ManagerBookingRequestsPage() {
  // Suspense lagbe karon search/filter URL query params pore.
  return (
    <Suspense fallback={<p className="py-16 text-center text-sm text-muted-foreground">Loading...</p>}>
      <ManagerBookingsView />
    </Suspense>
  )
}
