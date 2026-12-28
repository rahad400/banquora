import type { Metadata } from "next"
import { Suspense } from "react"
import { AdminBookingsView } from "@/components/dashboard/admin/AdminBookingsView"

export const metadata: Metadata = {
  title: "All Bookings | BANQUORA",
}

// Figma frame 32. Suspense lagbe karon tab/filter URL query params pore.
export default function AdminBookingsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading bookings...
        </p>
      }
    >
      <AdminBookingsView />
    </Suspense>
  )
}
