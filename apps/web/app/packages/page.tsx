import type { Metadata } from "next"
import { Suspense } from "react"
import { PackagesExplorer } from "@/components/packages/PackagesExplorer"

export const metadata: Metadata = {
  title: "Catering Services | BANQUORA",
  description:
    "Explore BANQUORA catering packages with transparent per-person pricing.",
}

export default function PackagesPage() {
  // Suspense lagbe karon PackagesExplorer URL query params pore.
  return (
    <Suspense fallback={<p className="py-16 text-center text-sm text-muted-foreground">Loading catering services...</p>}>
      <PackagesExplorer />
    </Suspense>
  )
}
