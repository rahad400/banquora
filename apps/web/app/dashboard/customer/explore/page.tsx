import type { Metadata } from "next"
import { Suspense } from "react"
import { CustomerExplore } from "@/components/dashboard/customer/CustomerExplore"

export const metadata: Metadata = {
  title: "Explore Packages | BANQUORA",
}

export default function CustomerExplorePage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-[#eadfcd]" />}>
      <CustomerExplore />
    </Suspense>
  )
}
