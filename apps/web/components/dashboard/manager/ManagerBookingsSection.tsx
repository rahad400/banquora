"use client"

import * as React from "react"
import Image from "next/image"
import { CalendarCheck, UtensilsCrossed } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type {
  BookingStage,
  ManagerBookingItem,
} from "./ManagerOverview"

const NEXT_STAGE_MAP: Partial<Record<BookingStage, BookingStage>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function getStageBadgeClass(status: BookingStage): string {
  switch (status) {
    case "In Progress":
      return "bg-[#541C2C] text-[#FAF5ED] dark:bg-[#7D2940]"
    case "Preparation":
      return "bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#7D2940]/25 dark:text-[#F3D8DF]"
    case "Confirmed":
      return "bg-[#C9A24B]/20 text-[#7A5A1A] dark:bg-[#C9A24B]/20 dark:text-[#E6CB88]"
    case "Completed":
      return "bg-emerald-600/15 text-emerald-800 dark:text-emerald-300"
    case "Pending":
      return "bg-amber-500/15 text-amber-800 dark:text-amber-300"
    default:
      return "bg-muted text-muted-foreground"
  }
}

interface ManagerBookingsSectionProps {
  activeConfirmed: ManagerBookingItem[]
  updatingId: string | null
  onAdvanceStage: (booking: ManagerBookingItem) => void
}

export function ManagerBookingsSection({
  activeConfirmed,
  updatingId,
  onAdvanceStage,
}: ManagerBookingsSectionProps) {
  const reduceMotion = useReducedMotion()

  return (
    <section className="min-w-0 space-y-4">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.22, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-2"
      >
        <div>
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
            Active Schedule
          </p>
          <h2 className="mt-1 font-serif text-[22px] font-bold text-foreground">
            Upcoming Confirmed Events
          </h2>
        </div>
        <p className="text-xs text-muted-foreground">
          {activeConfirmed.length === 0
            ? "No upcoming events scheduled"
            : `Showing ${Math.min(activeConfirmed.length, 3)} of ${activeConfirmed.length} upcoming events`}
        </p>
      </motion.div>

      {activeConfirmed.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {activeConfirmed.slice(0, 3).map((event, index) => {
            const nextStage = NEXT_STAGE_MAP[event.status]
            return (
              <motion.article
                key={event.id}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: reduceMotion ? 0 : 0.28 + index * 0.07,
                  ease: "easeOut",
                }}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-[#E5D8C8] bg-card shadow-[0_1px_2px_rgba(53,18,30,0.04)] dark:border-border"
              >
                {event.packageImage ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-secondary">
                    <Image
                      src={event.packageImage}
                      alt={event.packageName}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/9] w-full items-center justify-center bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
                    <UtensilsCrossed aria-hidden="true" className="size-8" />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 text-xs break-words text-muted-foreground">
                      {event.eventDate}
                      {event.eventTime ? ` · ${event.eventTime}` : ""}
                    </span>
                    <span
                      className={cn(
                        "inline-flex shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                        getStageBadgeClass(event.status)
                      )}
                    >
                      {event.status}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-lg leading-snug font-bold break-words text-foreground">
                    {event.packageName}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-5 break-words text-muted-foreground">
                    {event.customerName} · {event.venue}
                  </p>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE3D6] pt-4 dark:border-border">
                    <p className="text-[13px] font-semibold text-foreground">
                      {event.guests} guests · {formatUsd(event.totalAmount)}
                    </p>

                    {nextStage && (
                      <motion.div
                        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={updatingId === event.id}
                          onClick={() => onAdvanceStage(event)}
                          className="h-8 rounded-md border-[#D8C7B2] px-3.5 text-xs font-semibold hover:bg-[#FAF5ED] dark:border-border dark:hover:bg-secondary"
                        >
                          Update Stage
                        </Button>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.article>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card px-6 py-10 text-center">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
            <CalendarCheck aria-hidden="true" className="size-5" />
          </span>
          <p className="mt-3 font-serif text-base font-semibold text-foreground">
            No confirmed events yet
          </p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
            Once you accept booking requests, your confirmed events and
            preparation stages will appear in this schedule.
          </p>
        </div>
      )}
    </section>
  )
}
