import * as React from "react"
import { DashboardShell } from "@/components/dashboard/DashboardShell"

interface DashboardGroupLayoutProps {
  children: React.ReactNode
}

export default function DashboardGroupLayout({
  children,
}: DashboardGroupLayoutProps) {
  return <DashboardShell>{children}</DashboardShell>
}
