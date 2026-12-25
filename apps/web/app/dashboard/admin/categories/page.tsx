import type { Metadata } from "next"
import { Tags } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "Categories | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function AdminCategoriesPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Admin Portal"
        title="Categories"
        description="Package categories customers can browse, like Wedding or Corporate."
      />
      <TableShell
        icon={Tags}
        columns={["Category", "Packages", "Status", "Action"]}
        emptyTitle="No categories yet"
        emptyDescription="Categories will appear here once they are added from the server."
      />
    </div>
  )
}
