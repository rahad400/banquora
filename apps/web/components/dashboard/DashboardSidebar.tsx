"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, Utensils } from "lucide-react"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@workspace/ui/components/sidebar"
import { cn } from "@workspace/ui/lib/utils"
import type { DashboardPortalConfig } from "@/lib/dashboard-nav"

interface DashboardSidebarProps {
  config: DashboardPortalConfig
}

export function DashboardSidebar({ config }: DashboardSidebarProps) {
  const pathname = usePathname()
  const { setOpenMobile } = useSidebar()

  function isItemActive(href: string, exact?: boolean): boolean {
    if (exact) {
      return pathname === href
    }
    return pathname === href || pathname.startsWith(`${href}/`)
  }

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      <SidebarHeader className="border-b border-sidebar-border p-0">
        <div className="flex h-16 items-center px-4 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
          <Link
            href="/"
            onClick={() => setOpenMobile(false)}
            className="flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#D4B05E] text-[#35121E] shadow-xs">
              <Utensils aria-hidden="true" className="size-4.5 stroke-[2.2]" />
            </span>
            <span className="flex min-w-0 flex-col leading-tight group-data-[collapsible=icon]:hidden">
              <span className="font-serif text-base font-bold tracking-[0.06em] text-[#FAF5ED]">
                BANQUORA
              </span>
              <span className="truncate text-[11px] font-medium text-[#D9C7BC]">
                {config.portalSubtitle}
              </span>
            </span>
          </Link>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2.5 py-4 group-data-[collapsible=icon]:px-2">
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {config.navItems.map((item) => {
                const Icon = item.icon
                const active = isItemActive(item.href, item.exact)

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      isActive={active}
                      tooltip={item.label}
                      render={
                        <Link
                          href={item.href}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                      className={cn(
                        "h-10 rounded-xl px-3 text-sm font-medium transition-all duration-150",
                        active
                          ? "border border-[#C9A24B]/45 bg-[#541C2C]/90 font-semibold text-[#FAF5ED] shadow-xs hover:bg-[#541C2C] data-active:bg-[#541C2C]/90 data-active:text-[#FAF5ED]"
                          : "border border-transparent text-[#FAF5ED]/80 hover:bg-[#541C2C]/55 hover:text-[#FAF5ED]"
                      )}
                    >
                      <Icon
                        aria-hidden="true"
                        className={cn(
                          "size-4 shrink-0 transition-colors",
                          active ? "text-[#D4B05E]" : "text-[#FAF5ED]/75"
                        )}
                      />
                      <span>{item.label}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3.5 group-data-[collapsible=icon]:hidden">
        <div className="rounded-xl border border-[#C9A24B]/25 bg-[#461827]/70 p-3.5">
          <p className="text-xs font-semibold tracking-wide text-[#D4B05E]">
            {config.footerCard.title}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[#E5D7CE]">
            {config.footerCard.description}
          </p>
          {config.footerCard.linkHref.startsWith("mailto:") ? (
            <a
              href={config.footerCard.linkHref}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF5ED] transition-colors hover:text-[#D4B05E]"
            >
              <span>{config.footerCard.linkLabel}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </a>
          ) : (
            <Link
              href={config.footerCard.linkHref}
              onClick={() => setOpenMobile(false)}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF5ED] transition-colors hover:text-[#D4B05E]"
            >
              <span>{config.footerCard.linkLabel}</span>
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          )}
        </div>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
