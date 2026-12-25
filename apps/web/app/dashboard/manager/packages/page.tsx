import type { Metadata } from "next"
import { UtensilsCrossed } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { EmptyState } from "@/components/dashboard/EmptyState"

export const metadata: Metadata = {
  title: "My Packages | BANQUORA",
}

// Manager package list. Real packages will load from the server API.
// The create button stays disabled until that API exists — no dead links.
export default function ManagerPackagesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <DashboardPageHeading
          eyebrow="Partner Portal"
          title="My Packages"
          description="Your catering packages with USD per-guest pricing ($12 / $20 / $32 / $45 tiers)."
        />
        <button
          type="button"
          disabled
          title="Package creation opens when the server API is connected"
          className="inline-flex h-10 cursor-not-allowed items-center rounded-lg bg-[#541C2C]/50 px-5 text-sm font-semibold text-white"
        >
          + New Package
        </button>
      </div>
      <EmptyState
        icon={UtensilsCrossed}
        title="No packages yet"
        description="You have not published any catering package. Package creation opens when the server API is connected."
      />
    </div>
  )
}
