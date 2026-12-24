"use client"

import type { PointerEvent as ReactPointerEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { BadgeCheck, Star } from "lucide-react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { IMAGES } from "@/lib/images"

const TRUST_HIGHLIGHTS: string[] = [
  "500+ events catered",
  "Pay only after completion",
]

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function Hero() {
  const reduceMotion = useReducedMotion()

  // Subtle desktop mouse parallax for the floating badges (max ~10px)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const springX = useSpring(mouseX, { stiffness: 120, damping: 20, mass: 0.6 })
  const springY = useSpring(mouseY, { stiffness: 120, damping: 20, mass: 0.6 })
  const badgeX = useTransform(springX, [-0.5, 0.5], [-10, 10])
  const badgeY = useTransform(springY, [-0.5, 0.5], [-8, 8])

  function handlePointerMove(event: ReactPointerEvent<HTMLElement>) {
    if (reduceMotion || event.pointerType !== "mouse") return
    const rect = event.currentTarget.getBoundingClientRect()
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5)
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5)
  }

  function handlePointerLeave() {
    mouseX.set(0)
    mouseY.set(0)
  }

  return (
    <section
      aria-label="BANQUORA luxury catering introduction"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative flex min-h-[560px] w-full items-center overflow-hidden bg-[#3B0F1B] lg:min-h-[640px]"
    >
      <motion.div
        initial={{ scale: 1.05 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        className="absolute inset-0"
      >
        <Image
          src={IMAGES.hero}
          alt="Guests enjoying an open luxury banquet buffet served by uniformed BANQUORA catering staff"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right md:object-center"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#3B0F1B]/95 via-[#4A1423]/80 to-[#4A1423]/25 md:from-[#3B0F1B]/92 md:via-[#4A1423]/72 md:to-[#4A1423]/12"
      />

      {/* Floating glass badges: desktop only, decorative (same info is in the trust row) */}
      <motion.div
        aria-hidden="true"
        style={{ x: reduceMotion ? 0 : badgeX, y: reduceMotion ? 0 : badgeY }}
        className="pointer-events-none absolute right-10 bottom-12 z-10 hidden flex-col items-end gap-3 lg:flex xl:right-16"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={
            reduceMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 1, y: [0, -6, 0], rotate: [-1, 0.5, -1] }
          }
          transition={
            reduceMotion
              ? { duration: 0.5, delay: 0.6, ease: EASE_OUT }
              : {
                  opacity: { duration: 0.5, delay: 0.6, ease: EASE_OUT },
                  y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.1 },
                  rotate: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1.1 },
                }
          }
          className="flex items-center gap-2.5 rounded-xl border border-[#FAF5ED]/25 bg-[#2D0C15]/45 px-4 py-3 shadow-lg backdrop-blur-md"
        >
          <Star className="size-4 fill-[#C9A24B] text-[#C9A24B]" strokeWidth={2} />
          <span className="text-sm font-semibold text-[#FAF5ED]">4.9 rating</span>
          <span className="text-xs text-[#FAF5ED]/75">500+ events</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={
            reduceMotion
              ? { opacity: 1, y: 0 }
              : { opacity: 1, y: [0, -6, 0], rotate: [0.5, -1, 0.5] }
          }
          transition={
            reduceMotion
              ? { duration: 0.5, delay: 0.75, ease: EASE_OUT }
              : {
                  opacity: { duration: 0.5, delay: 0.75, ease: EASE_OUT },
                  y: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.25 },
                  rotate: { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.25 },
                }
          }
          className="mr-10 flex items-center gap-2.5 rounded-xl border border-[#FAF5ED]/25 bg-[#2D0C15]/45 px-4 py-3 shadow-lg backdrop-blur-md"
        >
          <BadgeCheck className="size-4 text-[#C9A24B]" strokeWidth={2} />
          <span className="text-sm font-semibold text-[#FAF5ED]">
            Pay only after completion
          </span>
        </motion.div>
      </motion.div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: EASE_OUT }}
            className="mb-5 flex items-center gap-3 text-xs font-medium tracking-[0.18em] text-[#FAF5ED]/90 uppercase"
          >
            <span
              aria-hidden="true"
              className="inline-block h-[1.5px] w-7 bg-[#C9A24B]"
            />
            <span>Premium Catering For Unforgettable Events</span>
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
            className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#FAF5ED] sm:text-5xl lg:text-[56px]"
          >
            Where Every Event
            <span className="mt-1 block">
              Becomes a{" "}
              <span className="inline-block border-b-[1.5px] border-[#C9A24B] pb-0.5 italic">
                Banquet.
              </span>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
            className="mt-6 max-w-lg text-base leading-relaxed text-[#FAF5ED]/85 sm:text-[17px]"
          >
            Discover vetted culinary houses, transparent per-plate pricing in
            USD, and dedicated event coordination for weddings, executive galas,
            and private celebrations.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.34, ease: EASE_OUT }}
            className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <motion.div
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="w-full sm:w-auto"
            >
              <Link
                href="/packages"
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-12 w-full rounded-lg bg-[#CEAD62] px-7 text-sm font-semibold text-[#2A1118] shadow-sm transition-colors duration-200 hover:bg-[#D9BA73] sm:w-auto"
                )}
              >
                Explore Catering Services
              </Link>
            </motion.div>

            <motion.div
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="w-full sm:w-auto"
            >
              <Link
                href="/contact"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-12 w-full rounded-lg border-[#FAF5ED]/55 bg-[#2D0C15]/35 px-7 text-sm font-medium text-[#FAF5ED] backdrop-blur-xs transition-colors duration-200 hover:bg-[#FAF5ED]/15 hover:text-[#FAF5ED] sm:w-auto"
                )}
              >
                Become a Catering Partner
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.44, ease: EASE_OUT }}
            className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-[#FAF5ED]/85 sm:text-[13px]"
          >
            <span className="inline-flex items-center gap-1.5">
              <Star
                aria-hidden="true"
                className="size-3.5 text-[#C9A24B]"
                strokeWidth={2}
              />
              <span>4.9 rating</span>
            </span>

            {TRUST_HIGHLIGHTS.map((item) => (
              <span key={item} className="inline-flex items-center gap-3">
                <span aria-hidden="true" className="text-[#FAF5ED]/45">
                  &middot;
                </span>
                <span>{item}</span>
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
