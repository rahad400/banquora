"use client"

import * as React from "react"
import { motion } from "motion/react"

interface RevealProps {
  children: React.ReactNode
  className?: string
  delay?: number
  y?: number
  duration?: number
}

// Scroll reveal copied from the reference animation style:
// fade + rise + very slight scale, once, transform/opacity only.
export function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  duration = 0.65,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
