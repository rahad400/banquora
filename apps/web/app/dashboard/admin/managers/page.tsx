import type { Metadata } from "next"
import { Suspense } from "react"
import { AdminManagersView } from "@/components/dashboard/admin/AdminManagersView"

export const metadata: Metadata = {
  title: "Catering Managers | BANQUORA",
}

// Figma frame 28. Suspense lagbe karon tab/search URL query params pore.
export default function AdminManagersPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading managers...
        </p>
      }
    >
      <AdminManagersView />
    </Suspense>
  )
}
