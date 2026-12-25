import type { Metadata } from "next"
import Link from "next/link"
import { CalendarCheck, Compass, CreditCard, User } from "lucide-react"

export const metadata: Metadata = {
  title: "Customer Dashboard | BANQUORA",
}

const QUICK_LINKS = [
  {
    title: "Explore Packages",
    description: "Browse curated menus by event type and per-guest tier.",
    href: "/dashboard/customer/explore",
    icon: Compass,
  },
  {
    title: "My Bookings",
    description: "Track event stages from Pending to Completed.",
    href: "/dashboard/customer/bookings",
    icon: CalendarCheck,
  },
  {
    title: "Payments",
    description: "Settle completed events securely and view receipts.",
    href: "/dashboard/customer/payments",
    icon: CreditCard,
  },
  {
    title: "Profile",
    description: "Manage your display name, contact info, and photo.",
    href: "/dashboard/customer/profile",
    icon: User,
  },
]

export default function CustomerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
          Customer Portal
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your event bookings, explore catering packages, and settle
          completed events.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {QUICK_LINKS.map((item) => {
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
