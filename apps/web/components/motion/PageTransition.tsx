"use client"

import * as React from "react"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"

interface PageTransitionProps {
  children: React.ReactNode
}

const NO_FADE_PREFIXES: string[] = [
  "/login",
  "/register",
  "/dashboard",
  "/admin",
  "/manager",
  "/customer",
]

export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname()

  const skipFade = NO_FADE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )

  if (skipFade) {
    return <>{children}</>
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
