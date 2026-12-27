import type { Metadata } from "next"
import { Suspense } from "react"
import { CustomerBookingsView } from "@/components/dashboard/customer/CustomerBookingsView"

export const metadata: Metadata = {
  title: "My Bookings | BANQUORA",
}

export default function CustomerBookingsPage() {
  // Suspense lagbe karon search/tab/sort/page URL query params pore.
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading...
        </p>
      }
    >
      <CustomerBookingsView />
    </Suspense>
  )
}
