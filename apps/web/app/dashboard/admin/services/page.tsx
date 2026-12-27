import type { Metadata } from "next"
import { UtensilsCrossed } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "All Packages | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function AdminPackagesPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Admin Portal"
        title="All Packages"
        description="Every catering package from every manager, with USD per-person pricing."
      />
      <TableShell
        icon={UtensilsCrossed}
        columns={["Package", "Manager", "Category", "Price / Person", "Min Guests", "Status", "Action"]}
        emptyTitle="No packages published yet"
        emptyDescription="Manager packages will appear here once they are created and approved."
      />
    </div>
  )
}
