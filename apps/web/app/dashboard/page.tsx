"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { DASHBOARD_PORTALS, normalizeDashboardRole } from "@/lib/dashboard-nav"

export default function DashboardRedirectPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  React.useEffect(() => {
    if (isPending || !session?.user) return
    const role = normalizeDashboardRole(session.user.role)
    router.replace(DASHBOARD_PORTALS[role].basePath)
  }, [isPending, session, router])

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader2
        aria-hidden="true"
        className="size-6 animate-spin text-[#541C2C] dark:text-[#D4B05E]"
      />
    </div>
  )
}
