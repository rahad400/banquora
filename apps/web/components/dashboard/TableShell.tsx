import type { LucideIcon } from "lucide-react"
import { EmptyState } from "@/components/dashboard/EmptyState"

interface TableShellProps {
  columns: string[]
  icon: LucideIcon
  emptyTitle: string
  emptyDescription: string
}

// Reusable table frame for dashboard list pages.
// Right now it shows an honest empty state (no fake rows).
// When the server API is ready, replace the empty row with real data rows.
// Rule: max 2 visible action buttons per row, the rest go in a "..." menu.
// The table scrolls inside itself on mobile, the page never breaks.
export function TableShell({
  columns,
  icon,
  emptyTitle,
  emptyDescription,
}: TableShellProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              {columns.map((column) => (
                <th key={column} className="px-5 py-3 font-semibold">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colSpan={columns.length} className="p-4">
                <EmptyState
                  icon={icon}
                  title={emptyTitle}
                  description={emptyDescription}
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
