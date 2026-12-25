import type { Metadata } from "next"
import { Building2 } from "lucide-react"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"
import { TableShell } from "@/components/dashboard/TableShell"

export const metadata: Metadata = {
  title: "Managers | BANQUORA",
}

// Empty table shell for now. Real rows will come from the server API
// (see dosc/API_CONNECTION.md for which endpoint feeds this page).
export default function AdminManagersPage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Admin Portal"
        title="Managers"
        description="Catering partners on BANQUORA. Approve or suspend a manager from here."
      />
      <TableShell
        icon={Building2}
        columns={["Manager", "Business", "Email", "Packages", "Status", "Action"]}
        emptyTitle="No managers yet"
        emptyDescription="When a catering business joins BANQUORA, their account will appear here."
      />
    </div>
  )
}
