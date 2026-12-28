"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { AiChatWidget } from "@/components/ai/AiChatWidget"
import { Footer } from "./Footer"
import { Navbar } from "./Navbar"

const HIDDEN_SHELL_PATHS = [
  "/login",
  "/register",
  "/customer",
  "/dashboard",
  "/manager",
  "/admin",
]

interface PublicShellProps {
  children: React.ReactNode
}

export function PublicShell({ children }: PublicShellProps) {
  const pathname = usePathname()
  const hideChrome = HIDDEN_SHELL_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )

  if (hideChrome) {
    return <main className="flex-1">{children}</main>
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      {/* Public AI chatbot — login charai sob visitor use korte parbe */}
      <AiChatWidget />
    </>
  )
}
