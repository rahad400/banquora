import type { Metadata } from "next"
import { Suspense } from "react"
import { ManagerServicesView } from "@/components/dashboard/manager/ManagerServicesView"

export const metadata: Metadata = {
  title: "My Catering Services | BANQUORA",
}

export default function ManagerServicesPage() {
  // Suspense lagbe karon search/filter URL query params pore.
  return (
    <Suspense fallback={<p className="py-16 text-center text-sm text-muted-foreground">Loading...</p>}>
      <ManagerServicesView />
    </Suspense>
  )
}
