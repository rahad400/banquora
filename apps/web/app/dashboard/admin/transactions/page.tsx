import type { Metadata } from "next"
import { Suspense } from "react"
import { AdminTransactionsView } from "@/components/dashboard/admin/AdminTransactionsView"

export const metadata: Metadata = {
  title: "Transactions & Revenue | BANQUORA",
}

// Figma frame 33. Suspense lagbe karon tab/filter URL query params pore.
export default function AdminTransactionsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-sm text-muted-foreground">
          Loading transactions...
        </p>
      }
    >
      <AdminTransactionsView />
    </Suspense>
  )
}
