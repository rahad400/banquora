import type { LucideIcon } from "lucide-react"
import {
  Building2,
  CalendarCheck,
  ClipboardList,
  Compass,
  CreditCard,
  LayoutGrid,
  Receipt,
  Store,
  Tags,
  User,
  Users,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"

export type DashboardRole = "customer" | "manager" | "admin"

export interface DashboardNavItem {
  label: string
  href: string
  icon: LucideIcon
  exact?: boolean
}

export interface DashboardFooterCard {
  title: string
  description: string
  linkLabel: string
  linkHref: string
}

export interface DashboardPortalConfig {
  role: DashboardRole
  portalSubtitle: string
  roleBadge: string
  basePath: string
  profilePath: string
  searchPlaceholder: string
  navItems: DashboardNavItem[]
  footerCard: DashboardFooterCard
}

export const DASHBOARD_PORTALS: Record<DashboardRole, DashboardPortalConfig> = {
  customer: {
    role: "customer",
    portalSubtitle: "Customer Portal",
    roleBadge: "Customer",
    basePath: "/dashboard/customer",
    profilePath: "/dashboard/customer/profile",
    searchPlaceholder: "Search bookings or packages...",
    navItems: [
      {
        label: "Overview",
        href: "/dashboard/customer",
        icon: LayoutGrid,
        exact: true,
      },
      {
        label: "Explore Packages",
        href: "/dashboard/customer/explore",
        icon: Compass,
      },
      {
        label: "My Bookings",
        href: "/dashboard/customer/bookings",
        icon: CalendarCheck,
      },
      {
        label: "Payments",
        href: "/dashboard/customer/payments",
        icon: CreditCard,
      },
      { label: "Profile", href: "/dashboard/customer/profile", icon: User },
    ],
    footerCard: {
      title: "Event Concierge",
      description: "Need menu adjustments or tasting scheduling?",
      linkLabel: "Contact Support",
      linkHref: "/contact",
    },
  },
  manager: {
    role: "manager",
    portalSubtitle: "Partner Portal",
    roleBadge: "Catering Manager",
    basePath: "/dashboard/manager",
    profilePath: "/dashboard/manager/profile",
    searchPlaceholder: "Search packages, requests, or clients...",
    navItems: [
      {
        label: "Overview",
        href: "/dashboard/manager",
        icon: LayoutGrid,
        exact: true,
      },
      {
        label: "My Services",
        href: "/dashboard/manager/services",
        icon: UtensilsCrossed,
      },
      {
        label: "Booking Requests",
        href: "/dashboard/manager/bookings",
        icon: ClipboardList,
      },
      {
        label: "Confirmed Events",
        href: "/dashboard/manager/events",
        icon: CalendarCheck,
      },
      {
        label: "Payments",
        href: "/dashboard/manager/payments",
        icon: Wallet,
      },
      {
        label: "Business Profile",
        href: "/dashboard/manager/business-profile",
        icon: Store,
      },
      { label: "Profile", href: "/dashboard/manager/profile", icon: User },
    ],
    footerCard: {
      title: "BANQUORA",
      description: "Where Every Event Becomes a Banquet.",
      linkLabel: "hello@banquora.com",
      linkHref: "mailto:hello@banquora.com",
    },
  },
  admin: {
    role: "admin",
    portalSubtitle: "Admin Portal",
    roleBadge: "Platform Admin",
    basePath: "/dashboard/admin",
    profilePath: "/dashboard/admin/profile",
    searchPlaceholder: "Search bookings, managers, or settings...",
    navItems: [
      {
        label: "Overview",
        href: "/dashboard/admin",
        icon: LayoutGrid,
        exact: true,
      },
      { label: "Managers", href: "/dashboard/admin/managers", icon: Building2 },
      { label: "Customers", href: "/dashboard/admin/customers", icon: Users },
      {
        label: "Packages",
        href: "/dashboard/admin/services",
        icon: UtensilsCrossed,
      },
      { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
      {
        label: "All Bookings",
        href: "/dashboard/admin/bookings",
        icon: CalendarCheck,
      },
      {
        label: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: Receipt,
      },
      { label: "Profile", href: "/dashboard/admin/profile", icon: User },
    ],
    footerCard: {
      title: "BANQUORA Admin Desk",
      description: "Where Every Event Becomes a Banquet.",
      linkLabel: "hello@banquora.com",
      linkHref: "mailto:hello@banquora.com",
    },
  },
}

export function normalizeDashboardRole(role?: string | null): DashboardRole {
  const normalized = role?.toLowerCase()
  if (normalized === "admin") return "admin"
  if (normalized === "manager") return "manager"
  return "customer"
}

export function getPortalFromPathname(pathname: string): DashboardRole | null {
  if (
    pathname === "/dashboard/admin" ||
    pathname.startsWith("/dashboard/admin/")
  ) {
    return "admin"
  }
  if (
    pathname === "/dashboard/manager" ||
    pathname.startsWith("/dashboard/manager/")
  ) {
    return "manager"
  }
  if (
    pathname === "/dashboard/customer" ||
    pathname.startsWith("/dashboard/customer/")
  ) {
    return "customer"
  }
  return null
}
