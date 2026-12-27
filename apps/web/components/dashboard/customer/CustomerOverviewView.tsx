"use client"

// Customer Overview — Figma layout, real server data.
// KPI 5ta boro screen-e ek row, phone/tablet-e wrap — overflow hobe na.
// Recent Bookings-e package cover photo, Next Event-e real stage progress.

import * as React from "react"
import Link from "next/link"
import {
  CalendarCheck,
  CheckCircle2,
  Clock3,
  MapPin,
  Plus,
  Radar,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { useSession } from "@/lib/auth-client"
import type { Booking, CateringService, Payment } from "@/lib/api-types"
import { getMyBookings } from "@/lib/services/bookings-api"
import { getMyPayments } from "@/lib/services/payments-api"
import { getServices } from "@/lib/services/services-api"

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

// Booking status -> payment badge lekha (pay-after-completion rule).
function paymentBadge(booking: Booking): string {
  if (booking.paymentStatus === "Paid") return "Paid in Full"
  if (booking.status === "Completed") return "Pay Now"
  if (booking.status === "Pending") return "No Advance"
  return "Pay After Event"
}

function statusBadgeClass(status: Booking["status"]): string {
  if (status === "Completed")
    return "bg-[#541C2C] text-[#FAF5ED] dark:bg-[#C8A46A] dark:text-[#35121E]"
  if (status === "Pending")
    return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
  if (status === "Rejected" || status === "Cancelled")
    return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
  return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
}

// Next Event progress: real stage onujayi 4 step.
const PROGRESS_STEPS = ["Booked", "Confirmed", "Preparation", "Event Day"]

function progressStep(status: Booking["status"]): number {
  if (status === "Pending") return 1
  if (status === "Confirmed") return 2
  if (status === "Preparation") return 3
  return 4 // In Progress
}

export function CustomerOverviewView() {
  const { data: session } = useSession()
  const reduceMotion = useReducedMotion()
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [covers, setCovers] = React.useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [bookingData, paymentData, serviceData] = await Promise.all([
          getMyBookings(),
          getMyPayments().catch(() => [] as Payment[]),
          getServices().catch(() => [] as CateringService[]),
        ])
        if (cancelled) return
        setBookings(bookingData)
        setPayments(paymentData)
        const coverMap: Record<string, string> = {}
        for (const service of serviceData) {
          if (service.imageUrl) coverMap[service._id] = service.imageUrl
        }
        setCovers(coverMap)
        setLoadError(null)
      } catch (error) {
        if (!cancelled) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Could not load your overview."
          )
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [])

  const firstName = (session?.user?.name ?? "").trim().split(" ")[0]

  // KPI — sob real booking/payment data theke.
  const totalPaid = payments
    .filter((payment) => payment.status === "Paid")
    .reduce((sum, payment) => sum + payment.amount, 0)
  const kpis = [
    { label: "Total Bookings", value: String(bookings.length), icon: CalendarCheck },
    {
      label: "Pending Requests",
      value: String(bookings.filter((b) => b.status === "Pending").length),
      icon: Clock3,
    },
    {
      label: "Confirmed Bookings",
      value: String(
        bookings.filter((b) =>
          ["Confirmed", "Preparation", "In Progress"].includes(b.status)
        ).length
      ),
      icon: CheckCircle2,
    },
    {
      label: "Completed Events",
      value: String(bookings.filter((b) => b.status === "Completed").length),
      icon: UtensilsCrossed,
    },
    { label: "Total Amount Paid", value: formatUsd(totalPaid), icon: Wallet },
  ]

  const recentBookings = [...bookings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 3)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const nextEvent = [...bookings]
    .filter(
      (b) =>
        ["Pending", "Confirmed", "Preparation", "In Progress"].includes(
          b.status
        ) && new Date(b.eventDate).getTime() >= today.getTime()
    )
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    )[0]

  const rise = (index: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: {
            duration: 0.45,
            delay: Math.min(index, 6) * 0.06,
            ease: "easeOut" as const,
          },
        }

  return (
    <div className="min-w-0 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            Customer Overview
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight break-words text-foreground sm:text-4xl">
            Welcome back{firstName ? `, ${firstName}` : ""}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Review your upcoming catering reservations, event progress, and
            post-event USD settlements.
          </p>
        </div>
        <Link
          href="/dashboard/customer/explore"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#541C2C] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-[#FAF5ED] transition hover:bg-[#35121E] active:scale-[0.97] motion-reduce:transition-none"
        >
          <Plus aria-hidden="true" className="size-4" />
          Book New Package
        </Link>
      </div>

      {loadError ? (
        <EmptyState
          title="Could not load overview"
          description={loadError}
        />
      ) : isLoading ? (
        <div
          aria-label="Loading overview"
          className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5"
        >
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : (
        <>
          {/* KPI 5ta — phone 2, tablet 3, boro screen-e ek row 5 */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
            {kpis.map((kpi, index) => {
              const Icon = kpi.icon
              return (
                <motion.div
                  key={kpi.label}
                  {...rise(index)}
                  className={`min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5 ${
                    index === kpis.length - 1
                      ? "col-span-2 lg:col-span-1"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-medium break-words text-muted-foreground sm:text-sm">
                      {kpi.label}
                    </p>
                    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#C8A46A]/15 dark:text-[#D4B05E]">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </div>
                  <p className="mt-2 font-serif text-2xl font-bold break-words text-foreground sm:text-3xl">
                    {kpi.value}
                  </p>
                </motion.div>
              )
            })}
          </div>

          {/* Recent + Next Event — phone/tablet ek column, desktop pasapashi */}
          <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <section className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif text-2xl font-bold text-foreground">
                  Recent Bookings
                </h2>
                <Link
                  href="/dashboard/customer/explore"
                  className="text-sm font-semibold text-[#541C2C] hover:underline dark:text-[#D4B05E]"
                >
                  Explore All Packages
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    title="No bookings yet"
                    description="Explore catering packages and book your first event."
                  />
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {recentBookings.map((booking, index) => (
                    <motion.li
                      key={booking._id}
                      {...rise(index)}
                      className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-shadow hover:shadow-md sm:gap-4 sm:p-4"
                    >
                      {covers[booking.serviceId] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={covers[booking.serviceId]}
                          alt={booking.packageName}
                          loading="lazy"
                          className="h-16 w-20 shrink-0 rounded-xl object-cover sm:h-20 sm:w-24"
                        />
                      ) : (
                        <span className="inline-flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-[#541C2C]/10 text-[#541C2C] sm:h-20 sm:w-24 dark:bg-[#C8A46A]/15 dark:text-[#D4B05E]">
                          <UtensilsCrossed
                            aria-hidden="true"
                            className="size-6"
                          />
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <h3 className="font-serif text-base font-semibold break-words text-foreground sm:text-lg">
                          {booking.packageName}
                        </h3>
                        <p className="mt-0.5 text-xs break-words text-muted-foreground sm:text-sm">
                          {formatDate(booking.eventDate)} · {booking.guests}{" "}
                          Guests · {formatUsd(booking.totalPrice)}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusBadgeClass(booking.status)}`}
                          >
                            {booking.status}
                          </span>
                          <span className="rounded-full bg-[#C8A46A]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#7A5A1E] dark:text-[#D4B05E]">
                            {paymentBadge(booking)}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/dashboard/customer/bookings/${booking._id}`}
                        className="shrink-0 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-foreground transition hover:border-[#C9A24B]/60 active:scale-[0.97] motion-reduce:transition-none sm:px-4 sm:text-sm"
                      >
                        View
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              )}
            </section>

            {/* Next Upcoming Event */}
            <motion.section
              {...rise(3)}
              className="min-w-0 rounded-2xl bg-[#35121E] p-5 text-[#FAF5ED] sm:p-6"
            >
              <p className="text-xs font-semibold tracking-widest text-[#C8A46A] uppercase">
                Next Upcoming Event
              </p>
              {nextEvent ? (
                <>
                  <h2 className="mt-3 font-serif text-2xl font-bold break-words">
                    {nextEvent.packageName}
                  </h2>
                  <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[#FAF5ED]/80">
                    <span>{formatDate(nextEvent.eventDate)}</span>
                    {nextEvent.venue ? (
                      <span className="inline-flex min-w-0 items-center gap-1">
                        <MapPin aria-hidden="true" className="size-3.5 shrink-0" />
                        <span className="break-words">{nextEvent.venue}</span>
                      </span>
                    ) : null}
                  </p>
                  <p className="mt-1 text-sm text-[#FAF5ED]/80">
                    {nextEvent.guests} Guests ·{" "}
                    {formatUsd(nextEvent.totalPrice)}
                  </p>

                  <div className="mt-5 rounded-xl bg-white/5 p-4">
                    <p className="text-sm">
                      <span className="font-semibold">
                        {nextEvent.status} Stage
                      </span>{" "}
                      <span className="text-[#C8A46A]">
                        {progressStep(nextEvent.status)} of 4 Complete
                      </span>
                    </p>
                    <div
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={4}
                      aria-valuenow={progressStep(nextEvent.status)}
                      aria-label="Event progress"
                      className="mt-3 h-2 overflow-hidden rounded-full bg-white/10"
                    >
                      <div
                        className="h-full rounded-full bg-[#C8A46A] transition-[width] duration-500 motion-reduce:transition-none"
                        style={{
                          width: `${(progressStep(nextEvent.status) / 4) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between gap-1 text-[11px] text-[#FAF5ED]/70">
                      {PROGRESS_STEPS.map((step, index) => (
                        <span
                          key={step}
                          className={
                            index < progressStep(nextEvent.status)
                              ? "font-semibold text-[#C8A46A]"
                              : ""
                          }
                        >
                          {step}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/customer/bookings/${nextEvent._id}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8A46A] px-4 py-3 text-sm font-bold text-[#35121E] transition hover:bg-[#D4B05E] active:scale-[0.98] motion-reduce:transition-none"
                  >
                    <Radar aria-hidden="true" className="size-4" />
                    Track Event
                  </Link>
                </>
              ) : (
                <>
                  <h2 className="mt-3 font-serif text-2xl font-bold">
                    No upcoming event
                  </h2>
                  <p className="mt-2 text-sm text-[#FAF5ED]/80">
                    Book a catering package and your next event will appear
                    here with live stage progress.
                  </p>
                  <Link
                    href="/dashboard/customer/explore"
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8A46A] px-4 py-3 text-sm font-bold text-[#35121E] transition hover:bg-[#D4B05E] active:scale-[0.98] motion-reduce:transition-none"
                  >
                    Explore Packages
                  </Link>
                </>
              )}
            </motion.section>
          </div>
        </>
      )}
    </div>
  )
}
