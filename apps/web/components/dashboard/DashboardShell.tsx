"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Loader2, ShieldAlert } from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import {
  SidebarInset,
  SidebarProvider,
} from "@workspace/ui/components/sidebar"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { useSession } from "@/lib/auth-client"
import {
  DASHBOARD_PORTALS,
  getPortalFromPathname,
  normalizeDashboardRole,
  type DashboardRole,
} from "@/lib/dashboard-nav"
import { DashboardHeader } from "./DashboardHeader"
import { DashboardSidebar } from "./DashboardSidebar"

interface DashboardShellProps {
  children: React.ReactNode
  requiredRole?: DashboardRole
}

export function DashboardShell({
  children,
  requiredRole,
}: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = useSession()

  const user = session?.user
  const userRole = normalizeDashboardRole(user?.role)
  const activePortalRole =
    requiredRole ?? getPortalFromPathname(pathname) ?? userRole
  const portalConfig = DASHBOARD_PORTALS[activePortalRole]

  React.useEffect(() => {
    if (!isPending && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(pathname)}`)
    }
  }, [isPending, user, router, pathname])

  if (isPending || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2
            aria-hidden="true"
            className="size-7 animate-spin text-[#541C2C] dark:text-[#D4B05E]"
          />
          <p className="text-sm font-medium text-muted-foreground">
            Loading your BANQUORA workspace...
          </p>
        </div>
      </div>
    )
  }

  const isUnauthorizedRole = userRole !== activePortalRole

  if (isUnauthorizedRole) {
    const allowedPortal = DASHBOARD_PORTALS[userRole]
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-xs sm:p-8">
          <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
            <ShieldAlert aria-hidden="true" className="size-6" />
          </div>
          <p className="mt-4 text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            403 · Access Restricted
          </p>
          <h1 className="mt-2 font-serif text-2xl font-bold text-foreground">
            You do not have access to this portal
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your account is signed in as{" "}
            <span className="font-semibold text-foreground">
              {allowedPortal.roleBadge}
            </span>
            . Continue to your assigned dashboard or return home.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href={allowedPortal.basePath}
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-10 rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED]"
              )}
            >
              Go to {allowedPortal.portalSubtitle}
            </Link>
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 rounded-lg border-border px-5 text-sm font-semibold"
              )}
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <TooltipProvider delay={150}>
      <SidebarProvider defaultOpen>
        <DashboardSidebar config={portalConfig} />
        <SidebarInset className="min-w-0 bg-background">
          <React.Suspense fallback={<div className="h-16 shrink-0 border-b border-border bg-card" />}>
            <DashboardHeader config={portalConfig} user={user} />
          </React.Suspense>
          <div className="flex-1 p-4 sm:p-6 lg:p-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
