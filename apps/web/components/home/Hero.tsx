"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { IMAGES } from "@/lib/images"

const TRUST_HIGHLIGHTS: string[] = [
  "Transparent USD pricing",
  "Pay only after completion",
]

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function Hero() {
  const sectionRef = React.useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  // Phone-e parallax bondho: image banner hishebe upore thake, scroll-e sore gele gap hobe.
  const [isDesktop, setIsDesktop] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)")
    const update = () => setIsDesktop(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  // Layered parallax copied from the reference animation:
  // background moves slower than the text while scrolling away.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  })
  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, 80])
  const contentY = useTransform(scrollYProgress, [0, 1], [0, -40])
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35])

  return (
    <section
      ref={sectionRef}
      aria-label="BANQUORA luxury catering introduction"
      className="relative flex w-full flex-col overflow-hidden bg-[#3B0F1B] md:min-h-[560px] md:flex-row md:items-center lg:min-h-[640px]"
    >
      {/* Phone: full-scene image banner upore, text niche. Desktop: ager full background. */}
      <motion.div
        style={reduceMotion || !isDesktop ? undefined : { y: backgroundY }}
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: EASE_OUT }}
        className="relative aspect-[16/10] w-full shrink-0 overflow-hidden md:absolute md:inset-x-0 md:-inset-y-20 md:aspect-auto md:w-auto"
      >
        <Image
          src={IMAGES.hero}
          alt="Guests enjoying an open luxury banquet buffet served by uniformed BANQUORA catering staff"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Phone-e banner-er niche burgundy-te soft fade */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#3B0F1B] to-transparent md:hidden"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-gradient-to-r md:block md:from-[#3B0F1B]/92 md:via-[#4A1423]/72 md:to-[#4A1423]/12"
      />

      <motion.div
        style={
          reduceMotion
            ? undefined
            : { y: contentY, opacity: contentOpacity }
        }
        className="relative z-10 mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 md:py-20 lg:px-8 lg:py-24"
      >
        <div className="max-w-xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT }}
            className="mb-5 flex items-center gap-3 text-xs font-medium tracking-[0.18em] text-[#FAF5ED]/90 uppercase"
          >
            <span
              aria-hidden="true"
              className="inline-block h-[1.5px] w-7 bg-[#C9A24B]"
            />
            <span>Premium Catering For Unforgettable Events</span>
          </motion.p>

          {/* Masked line reveal: each heading line rises from behind a mask. */}
          <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#FAF5ED] sm:text-5xl lg:text-[56px]">
            <span className="block overflow-hidden pb-2 -mb-2">
              <motion.span
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.25, ease: EASE_OUT }}
                className="block"
              >
                Where Every Event
              </motion.span>
            </span>
            <span className="mt-1 block overflow-hidden pb-2 -mb-2">
              <motion.span
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.85, delay: 0.37, ease: EASE_OUT }}
                className="block"
              >
                Becomes a{" "}
                <span className="inline-block border-b-[1.5px] border-[#C9A24B] pb-0.5 italic">
                  Banquet.
                </span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.55, ease: EASE_OUT }}
            className="mt-6 max-w-lg text-base leading-relaxed text-[#FAF5ED]/85 sm:text-[17px]"
          >
            Discover vetted culinary houses, transparent per-plate pricing in
            USD, and dedicated event coordination for weddings, executive galas,
            and private celebrations.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.67, ease: EASE_OUT }}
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

          <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-[#FAF5ED]/85 sm:text-[13px]">
            {TRUST_HIGHLIGHTS.map((item, index) => (
              <motion.span
                key={item}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.55,
                  delay: 0.8 + index * 0.1,
                  ease: EASE_OUT,
                }}
                className="inline-flex items-center gap-3"
              >
                {index > 0 && (
                  <span aria-hidden="true" className="text-[#FAF5ED]/45">
                    &middot;
                  </span>
                )}
                <span>{item}</span>
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}
