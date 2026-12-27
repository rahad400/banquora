"use client"

import * as React from "react"
import Image from "next/image"
import { CalendarCheck, UtensilsCrossed } from "lucide-react"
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
  onAdvanceStage: (bookingId: string) => void
}

export function ManagerBookingsSection({
  activeConfirmed,
  onAdvanceStage,
}: ManagerBookingsSectionProps) {

  return (
    <>
      {/* Upcoming Confirmed Events — grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
              Active Schedule
            </p>
            <h2 className="mt-0.5 font-serif text-xl font-bold text-foreground">
              Upcoming Confirmed Events
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            {activeConfirmed.length === 0
              ? "No upcoming events scheduled"
              : `Showing ${Math.min(activeConfirmed.length, 3)} of ${activeConfirmed.length} upcoming events`}
          </p>
        </div>

        {activeConfirmed.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activeConfirmed.slice(0, 3).map((event) => {
              const total = event.guests * event.pricePerPerson
              const nextStage = NEXT_STAGE_MAP[event.status]
              return (
                <article
                  key={event.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
                >
                  {event.packageImage ? (
                    <div className="relative aspect-[16/10] w-full bg-secondary">
                      <Image
                        src={event.packageImage}
                        alt={event.packageName}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/10] w-full items-center justify-center bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
                      <UtensilsCrossed aria-hidden="true" className="size-8" />
                    </div>
                  )}

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        {event.eventDate}
                        {event.eventTime ? ` · ${event.eventTime}` : ""}
                      </span>
                      <span
                        className={cn(
                          "inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                          getStageBadgeClass(event.status)
                        )}
                      >
                        {event.status}
                      </span>
                    </div>

                    <h3 className="mt-2 font-serif text-base font-bold text-foreground">
                      {event.packageName}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {event.customerName} · {event.venue}
                    </p>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                      <div>
                        <p className="text-xs font-semibold text-foreground">
                          {event.guests} guests · {formatUsd(total)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {formatUsd(event.pricePerPerson)} / person
                        </p>
                      </div>

                      {nextStage && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => onAdvanceStage(event.id)}
                          className="h-8 rounded-lg border-border text-xs font-semibold"
                        >
                          Update Stage
                        </Button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-10 text-center">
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

    </>
  )
}
