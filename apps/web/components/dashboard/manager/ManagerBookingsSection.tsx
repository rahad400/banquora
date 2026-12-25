"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { CalendarCheck, MoreHorizontal, UtensilsCrossed } from "lucide-react"
import { Button, buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type {
  BookingStage,
  ManagerBookingItem,
  PaymentStatus,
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

function getPaymentBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case "Paid":
      return "bg-emerald-600/15 text-emerald-800 dark:text-emerald-300"
    case "Failed":
      return "bg-destructive/15 text-destructive"
    case "Refunded":
      return "bg-muted text-muted-foreground"
    default:
      return "bg-[#C9A24B]/15 text-[#7A5A1A] dark:text-[#E6CB88]"
  }
}

interface ManagerBookingsSectionProps {
  bookings: ManagerBookingItem[]
  activeConfirmed: ManagerBookingItem[]
  onAcceptBooking: (bookingId: string) => void
  onRejectBooking: (bookingId: string) => void
  onAdvanceStage: (bookingId: string) => void
}

export function ManagerBookingsSection({
  bookings,
  activeConfirmed,
  onAcceptBooking,
  onRejectBooking,
  onAdvanceStage,
}: ManagerBookingsSectionProps) {
  const [openMenuId, setOpenMenuId] = React.useState<string | null>(null)
  const tableMenuRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!openMenuId) return

    function handleClickOutside(event: MouseEvent) {
      if (
        tableMenuRef.current &&
        !tableMenuRef.current.contains(event.target as Node)
      ) {
        setOpenMenuId(null)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [openMenuId])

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
              : `Showing ${Math.min(activeConfirmed.length, 6)} of ${activeConfirmed.length} upcoming events`}
          </p>
        </div>

        {activeConfirmed.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {activeConfirmed.slice(0, 6).map((event) => {
              const total = event.guests * event.pricePerPerson
              const nextStage = NEXT_STAGE_MAP[event.status]
              return (
                <article
                  key={event.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xs"
                >
                  {event.packageImage && (
                    <div className="relative aspect-[16/10] w-full bg-secondary">
                      <Image
                        src={event.packageImage}
                        alt={event.packageName}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover"
                      />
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

      {/* Recent Bookings Table — full width, scrolls inside itself on mobile, max 2 visible actions + dropdown */}
      <section className="rounded-2xl border border-border bg-card shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
              Reservations Ledger
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-bold text-foreground">
              Recent Bookings
            </h2>
          </div>
          <Link
            href="/dashboard/manager/bookings"
            className="text-xs font-semibold text-[#541C2C] hover:underline dark:text-[#D4B05E]"
          >
            View All Requests
          </Link>
        </div>

        {bookings.length > 0 ? (
          <div ref={tableMenuRef} className="w-full overflow-x-auto">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-secondary/40 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  <th className="px-5 py-3">Booking</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Package &amp; Venue</th>
                  <th className="px-4 py-3">Event Date</th>
                  <th className="px-4 py-3">Total (USD)</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => {
                  const total = booking.guests * booking.pricePerPerson
                  const nextStage = NEXT_STAGE_MAP[booking.status]
                  const isMenuOpen = openMenuId === booking.id

                  return (
                    <tr
                      key={booking.id}
                      className="transition-colors hover:bg-secondary/25"
                    >
                      <td className="px-5 py-3.5 align-top font-mono text-xs font-semibold text-foreground">
                        {booking.bookingCode}
                      </td>
                      <td className="max-w-[160px] px-4 py-3.5 align-top text-sm font-medium text-foreground">
                        <span className="line-clamp-2">
                          {booking.customerName}
                        </span>
                      </td>
                      <td className="max-w-[220px] px-4 py-3.5 align-top">
                        <p className="line-clamp-2 font-medium text-foreground">
                          {booking.packageName}
                        </p>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">
                          {booking.venue}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top text-xs text-foreground">
                        {booking.eventDate}
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <p className="text-sm font-semibold text-foreground">
                          {formatUsd(total)}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {booking.guests} × {formatUsd(booking.pricePerPerson)}
                          /guest
                        </p>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            getStageBadgeClass(booking.status)
                          )}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 align-top">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                            getPaymentBadgeClass(booking.paymentStatus)
                          )}
                        >
                          {booking.paymentStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 align-top text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/dashboard/manager/bookings/${booking.id}`}
                            className={cn(
                              buttonVariants({ variant: "outline", size: "sm" }),
                              "h-8 rounded-lg px-2.5 text-xs font-semibold"
                            )}
                          >
                            View
                          </Link>

                          {booking.status === "Pending" && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                onAcceptBooking(booking.id)
                                setOpenMenuId(null)
                              }}
                              className="h-8 rounded-lg bg-[#541C2C] px-2.5 text-xs font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940]"
                            >
                              Accept
                            </Button>
                          )}

                          {nextStage && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => {
                                onAdvanceStage(booking.id)
                                setOpenMenuId(null)
                              }}
                              className="h-8 rounded-lg bg-[#541C2C] px-2.5 text-xs font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940]"
                            >
                              Next Stage
                            </Button>
                          )}

                          <div className="relative">
                            <button
                              type="button"
                              aria-label={`More actions for ${booking.bookingCode}`}
                              aria-expanded={isMenuOpen}
                              aria-haspopup="menu"
                              onClick={() =>
                                setOpenMenuId(isMenuOpen ? null : booking.id)
                              }
                              className="inline-flex size-8 items-center justify-center rounded-lg border border-border bg-background text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                            >
                              <MoreHorizontal
                                aria-hidden="true"
                                className="size-4"
                              />
                            </button>

                            {isMenuOpen && (
                              <div
                                role="menu"
                                className="absolute right-0 z-20 mt-1.5 w-40 overflow-hidden rounded-xl border border-border bg-card p-1 text-left shadow-lg"
                              >
                                <Link
                                  href={`/dashboard/manager/bookings/${booking.id}`}
                                  role="menuitem"
                                  onClick={() => setOpenMenuId(null)}
                                  className="block rounded-lg px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary/70"
                                >
                                  View Details
                                </Link>
                                {booking.status === "Pending" && (
                                  <button
                                    type="button"
                                    role="menuitem"
                                    onClick={() => {
                                      onRejectBooking(booking.id)
                                      setOpenMenuId(null)
                                    }}
                                    className="block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium text-destructive hover:bg-destructive/10"
                                  >
                                    Decline Request
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <span className="inline-flex size-11 items-center justify-center rounded-full bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
              <UtensilsCrossed aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 font-serif text-base font-semibold text-foreground">
              No bookings yet
            </p>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
              Publish your catering packages to start receiving event booking
              requests from customers.
            </p>
            <Link
              href="/dashboard/manager/packages"
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "mt-4 h-9 rounded-lg border-border px-4 text-xs font-semibold text-[#541C2C] dark:text-[#D4B05E]"
              )}
            >
              Manage Packages
            </Link>
          </div>
        )}
      </section>
    </>
  )
}
