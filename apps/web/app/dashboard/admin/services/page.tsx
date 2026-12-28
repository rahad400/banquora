import type { Metadata } from "next"
import { Suspense } from "react"
import { AdminPackagesView } from "@/components/dashboard/admin/AdminPackagesView"

export const metadata: Metadata = {
  title: "All Packages | BANQUORA",
}

// Figma frame 30. Route /services thakleo page-er naam All Packages.
// Suspense lagbe karon search/filter URL query params pore.
export default function AdminPackagesPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading packages...
        </p>
      }
    >
      <AdminPackagesView />
    </Suspense>
  )
}
