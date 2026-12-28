import type { Metadata } from "next"
import { Suspense } from "react"
import { AdminCustomersView } from "@/components/dashboard/admin/AdminCustomersView"

export const metadata: Metadata = {
  title: "Customers & Roles | BANQUORA",
}

// Figma frame 29. Suspense lagbe karon tab/search URL query params pore.
export default function AdminCustomersPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading customers...
        </p>
      }
    >
      <AdminCustomersView />
    </Suspense>
  )
}
