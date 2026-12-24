"use client"

import Image from "next/image"
import { motion } from "motion/react"
import { IMAGES } from "@/lib/images"

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1]

export function AboutHero() {
  return (
    <section
      aria-labelledby="about-hero-heading"
      className="relative flex min-h-[440px] w-full items-center overflow-hidden bg-[#3B0F1B] md:aspect-[16/9] md:min-h-0"
    >
      <motion.div
        initial={{ opacity: 0.9, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: EASE_OUT }}
        className="absolute inset-0"
      >
        <Image
          src={IMAGES.aboutChef}
          alt="BANQUORA culinary team plating gourmet banquet courses in an upscale kitchen"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#4A1525]/88 via-[#4A1525]/55 to-[#4A1525]/15 md:from-[#4A1525]/82 md:via-[#4A1525]/42 md:to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: EASE_OUT }}
            className="mb-4 flex items-center gap-3 text-[11px] font-medium tracking-[0.2em] text-[#FAF5ED]/90 uppercase"
          >
            <span
              aria-hidden="true"
              className="inline-block h-[1.5px] w-7 bg-[#C9A24B]"
            />
            <span>About BANQUORA</span>
          </motion.p>

          <motion.h1
            id="about-hero-heading"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT }}
            className="font-serif text-4xl font-bold tracking-tight text-[#FAF5ED] sm:text-5xl lg:text-[54px]"
          >
            Our Story
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: EASE_OUT }}
            className="mt-4 max-w-xl text-sm leading-relaxed text-[#FAF5ED]/90 sm:text-base"
          >
            We built BANQUORA to replace opaque catering quotes and last-minute
            uncertainty with verified culinary houses, fixed USD menus, and calm
            execution.
          </motion.p>
        </div>
      </div>
    </section>
  )
}
