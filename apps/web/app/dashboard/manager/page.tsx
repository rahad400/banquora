import type { Metadata } from "next"
import Link from "next/link"
import {
  CalendarCheck,
  ClipboardList,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"

export const metadata: Metadata = {
  title: "Partner Dashboard | BANQUORA",
}

const PARTNER_SHORTCUTS = [
  {
    title: "My Packages",
    description: "Create, update, and publish your catering menus.",
    href: "/dashboard/manager/packages",
    icon: UtensilsCrossed,
  },
  {
    title: "Booking Requests",
    description: "Review and accept or decline new client requests.",
    href: "/dashboard/manager/bookings",
    icon: ClipboardList,
  },
  {
    title: "Confirmed Events",
    description: "Advance event status from Preparation to Completed.",
    href: "/dashboard/manager/events",
    icon: CalendarCheck,
  },
  {
    title: "Revenue & Payments",
    description: "View verified payouts and completed events awaiting payment.",
    href: "/dashboard/manager/payments",
    icon: Wallet,
  },
]

export default function ManagerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
          Partner Portal
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground">
          Manager Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your catering packages, incoming requests, event preparation,
          and settled payouts.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PARTNER_SHORTCUTS.map((item) => {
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
