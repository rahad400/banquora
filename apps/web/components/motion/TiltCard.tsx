"use client"

import * as React from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

interface TiltCardProps {
  children: React.ReactNode
  className?: string
  maxTilt?: number
}

/**
 * Subtle CSS 3D tilt that follows the cursor.
 * Desktop fine-pointer only; touch and reduced-motion users get a normal card.
 */
export function TiltCard({
  children,
  className,
  maxTilt = 6,
}: TiltCardProps) {
  const reduceMotion = useReducedMotion()

  // Pointer position inside the card, normalized to -0.5 .. 0.5
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)

  const springX = useSpring(pointerX, { stiffness: 180, damping: 22, mass: 0.6 })
  const springY = useSpring(pointerY, { stiffness: 180, damping: 22, mass: 0.6 })

  const rotateY = useTransform(springX, [-0.5, 0.5], [-maxTilt, maxTilt])
  const rotateX = useTransform(springY, [-0.5, 0.5], [maxTilt, -maxTilt])

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion) return
    if (!window.matchMedia("(pointer: fine)").matches) return

    const rect = event.currentTarget.getBoundingClientRect()
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5)
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  function handlePointerLeave() {
    pointerX.set(0)
    pointerY.set(0)
  }

  return (
    <motion.div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 1000,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
