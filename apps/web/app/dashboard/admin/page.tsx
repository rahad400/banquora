import type { Metadata } from "next"
import Link from "next/link"
import { Building2, CalendarCheck, Receipt, Users } from "lucide-react"

export const metadata: Metadata = {
  title: "Admin Dashboard | BANQUORA",
}

const ADMIN_SHORTCUTS = [
  {
    title: "Managers",
    description: "Authorize catering partners and manage active accounts.",
    href: "/dashboard/admin/managers",
    icon: Building2,
  },
  {
    title: "Customers & Roles",
    description: "Inspect platform users and assign account roles.",
    href: "/dashboard/admin/customers",
    icon: Users,
  },
  {
    title: "All Bookings",
    description: "Monitor active events and booking statuses platform-wide.",
    href: "/dashboard/admin/bookings",
    icon: CalendarCheck,
  },
  {
    title: "Transactions",
    description: "Audit settled payments and platform revenue.",
    href: "/dashboard/admin/transactions",
    icon: Receipt,
  },
]

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
          Admin Portal
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground">
          Platform Governance
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Oversee catering managers, customer roles, packages, bookings, and
          transactions.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ADMIN_SHORTCUTS.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-2xl border border-border bg-card p-5 transition-all hover:border-[#C9A24B]/60 hover:shadow-xs"
            >
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <h2 className="mt-4 font-serif text-lg font-semibold text-foreground group-hover:text-[#541C2C] dark:group-hover:text-[#D4B05E]">
                {item.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
