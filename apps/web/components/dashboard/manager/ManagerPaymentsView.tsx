"use client"

// Manager Revenue & Payments — Figma layout, sob real server data.
// Customer Completed event-er taka dilei ekhane revenue dekhabe.
// UI-te gateway-er naam nai, shudhu "Card Payment" / "Secure Checkout".

import * as React from "react"
import Link from "next/link"
import {
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Eye,
  Search,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { cn } from "@workspace/ui/lib/utils"
import { EmptyState } from "@/components/dashboard/EmptyState"
import type { Booking, Payment } from "@/lib/api-types"
import { getManagerBookings } from "@/lib/services/bookings-api"
import { getManagerDashboard } from "@/lib/services/dashboard-api"
import { getManagerPayments } from "@/lib/services/payments-api"
import { getProfile } from "@/lib/services/profile-api"
import { useQueryFilters } from "@/lib/use-query-filters"

interface MonthlyPoint {
  month: string
  shortMonth: string
  amount: number
}

interface KpiItem {
  label: string
  value: string
  note: string
  icon: LucideIcon
  accentClassName: string
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatCompactUsd(amount: number): string {
  if (amount >= 1000) {
    return `$${(amount / 1000).toFixed(1).replace(/\.0$/, "")}k`
  }
  return formatUsd(amount)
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

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "C"
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}

// Customer photo thakle photo, na thakle initials circle.
function CustomerAvatar({
  name,
  image,
}: {
  name: string
  image?: string
}) {
  const [photoFailed, setPhotoFailed] = React.useState(false)

  if (image && !photoFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt={name}
        onError={() => setPhotoFailed(true)}
        className="size-11 shrink-0 rounded-full border border-[#E5D8C8] object-cover dark:border-border"
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-[#541C2C] font-serif text-sm font-bold text-[#E6CB88] dark:bg-[#7D2940]"
    >
      {getInitials(name)}
    </span>
  )
}

// Last 6 month-er chart point. Dashboard data na pele paid payment
// record theke hisab hobe — fake revenue kokhono na.
function buildMonthlyRevenue(
  rows: { _id: { year: number; month: number }; revenue: number }[],
  paidPayments: Payment[]
): MonthlyPoint[] {
  const points: MonthlyPoint[] = []
  const now = new Date()

  for (let offset = 5; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const row = rows.find(
      (item) =>
        item._id.year === date.getFullYear() &&
        item._id.month === date.getMonth() + 1
    )
    const paymentTotal = paidPayments
      .filter((payment) => {
        const paidDate = new Date(payment.paidAt || payment.createdAt)
        return (
          paidDate.getFullYear() === date.getFullYear() &&
          paidDate.getMonth() === date.getMonth()
        )
      })
      .reduce((sum, payment) => sum + payment.amount, 0)

    points.push({
      month: new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
      }).format(date),
      shortMonth: new Intl.DateTimeFormat("en-US", { month: "short" }).format(
        date
      ),
      amount: row?.revenue ?? paymentTotal,
    })
  }

  return points
}

export function ManagerPaymentsView() {
  const reduceMotion = useReducedMotion()
  // Search + tab URL query-te thake, jate Back asle filter reset na hoy.
  const { values, setValue, resetFilters } = useQueryFilters({
    search: "",
    view: "all",
  })
  const [businessName, setBusinessName] = React.useState("")
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [totalReceived, setTotalReceived] = React.useState(0)
  const [monthlyRows, setMonthlyRows] = React.useState<
    { _id: { year: number; month: number }; revenue: number }[]
  >([])
  const [successfulTransactions, setSuccessfulTransactions] =
    React.useState<number | null>(null)
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  React.useEffect(() => {
    let cancelled = false

    Promise.allSettled([
      getManagerBookings(),
      getManagerPayments(),
      getManagerDashboard(),
      getProfile(),
    ])
      .then(([bookingResult, paymentResult, dashboardResult, profileResult]) => {
        if (cancelled) return

        if (bookingResult.status === "rejected" && paymentResult.status === "rejected") {
          throw bookingResult.reason
        }
        if (bookingResult.status === "fulfilled") {
          setBookings(bookingResult.value)
        }
        if (paymentResult.status === "fulfilled") {
          setPayments(paymentResult.value.payments)
          setTotalReceived(paymentResult.value.totalReceived)
        }
        if (dashboardResult.status === "fulfilled") {
          setMonthlyRows(dashboardResult.value.monthlyRevenue)
          setSuccessfulTransactions(
            dashboardResult.value.successfulTransactions
          )
          if (paymentResult.status === "rejected") {
            setTotalReceived(dashboardResult.value.totalRevenueReceived)
          }
        }
        if (profileResult.status === "fulfilled") {
          setBusinessName(profileResult.value.businessName ?? "")
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setLoadError(
            error instanceof Error ? error.message : "Could not load payments."
          )
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (isLoading) {
    return (
      <div className="space-y-5" aria-label="Loading revenue and payments">
        <div className="h-24 animate-pulse rounded-2xl bg-muted" />
        <div className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-32 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
        <div className="h-80 animate-pulse rounded-2xl bg-muted" />
      </div>
    )
  }

  if (loadError) {
    return (
      <EmptyState
        icon={Wallet}
        title="Could not load payments"
        description={loadError}
      />
    )
  }

  const completedBookings = bookings.filter(
    (booking) => booking.status === "Completed"
  )
  const awaitingBookings = completedBookings
    .filter((booking) => booking.paymentStatus !== "Paid")
    .sort(
      (first, second) =>
        new Date(first.eventDate).getTime() -
        new Date(second.eventDate).getTime()
    )
  const awaitingTotal = awaitingBookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  )
  const paidPayments = payments
    .filter((payment) => payment.status === "Paid")
    .sort(
      (first, second) =>
        new Date(second.paidAt || second.createdAt).getTime() -
        new Date(first.paidAt || first.createdAt).getTime()
    )
  const receivedTotal =
    totalReceived > 0
      ? totalReceived
      : paidPayments.reduce((sum, payment) => sum + payment.amount, 0)
  const monthlyRevenue = buildMonthlyRevenue(monthlyRows, paidPayments)
  const chartTotal = monthlyRevenue.reduce(
    (sum, point) => sum + point.amount,
    0
  )
  const peakMonth = monthlyRevenue.reduce<MonthlyPoint | null>(
    (peak, current) =>
      !peak || current.amount > peak.amount ? current : peak,
    null
  )
  const maxBarAmount = Math.max(
    ...monthlyRevenue.map((point) => point.amount),
    1
  )
  const bookingById = new Map(bookings.map((booking) => [booking._id, booking]))

  const searchText = values.search.trim().toLowerCase()
  const visibleAwaiting = awaitingBookings.filter((booking) => {
    if (!searchText) return true
    return [
      booking.customerName,
      booking.customerEmail,
      booking.packageName,
      booking.bookingId,
      booking.venue ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchText)
  })
  const visiblePayments = paidPayments.filter((payment) => {
    if (!searchText) return true
    const booking = bookingById.get(payment.bookingId)
    return [
      booking?.customerName ?? "",
      payment.customerEmail ?? "",
      payment.serviceName ?? "",
      payment.bookingCode ?? "",
      payment.transactionId,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchText)
  })

  const activeView =
    values.view === "awaiting" || values.view === "received"
      ? values.view
      : "all"
  const showAwaiting = activeView === "all" || activeView === "awaiting"
  const showReceived = activeView === "all" || activeView === "received"

  const kpis: KpiItem[] = [
    {
      label: "Total Revenue Received",
      value: formatUsd(receivedTotal),
      note: "Settled after completed events",
      icon: Wallet,
      accentClassName:
        "bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#7D2940]/25 dark:text-[#F3D8DF]",
    },
    {
      label: "Awaiting Payment",
      value: formatUsd(awaitingTotal),
      note: `${awaitingBookings.length} completed ${
        awaitingBookings.length === 1 ? "event" : "events"
      } waiting`,
      icon: Clock,
      accentClassName:
        "bg-[#C9A24B]/18 text-[#7A5A1A] dark:text-[#E6CB88]",
    },
    {
      label: "Completed Events",
      value: String(completedBookings.length),
      note: "Events finished by your team",
      icon: CalendarCheck,
      accentClassName:
        "bg-[#541C2C]/10 text-[#541C2C] dark:bg-[#7D2940]/25 dark:text-[#F3D8DF]",
    },
    {
      label: "Successful Transactions",
      value: String(successfulTransactions ?? paidPayments.length),
      note: "Verified Card Payment records",
      icon: CheckCircle2,
      accentClassName:
        "bg-emerald-600/12 text-emerald-800 dark:text-emerald-300",
    },
  ]

  const tabs = [
    { value: "all", label: "All Payments", count: awaitingBookings.length + paidPayments.length },
    { value: "awaiting", label: "Awaiting", count: awaitingBookings.length },
    { value: "received", label: "Received", count: paidPayments.length },
  ]

  return (
    <div className="min-w-0 space-y-6">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
            {businessName || "Catering Partner"}
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold break-words text-foreground sm:text-4xl">
            Revenue &amp; Payments
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Track settled payouts and completed events awaiting customer
            payment. You get paid in full after each event — no advance, no
            partial payment.
          </p>
        </div>
        <span className="inline-flex shrink-0 rounded-full border border-[#E5D8C8] bg-card px-3.5 py-2 text-xs font-semibold text-[#541C2C] dark:border-border dark:text-[#E6CB88]">
          Secure Checkout · USD
        </span>
      </motion.header>

      <section
        aria-label="Revenue summary"
        className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 xl:grid-cols-4"
      >
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <motion.article
              key={kpi.label}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : index * 0.07,
                ease: "easeOut",
              }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              className="group relative min-w-0 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-gradient-to-br from-card to-[#FAF5ED] p-5 shadow-[0_1px_2px_rgba(53,18,30,0.04)] transition-shadow hover:shadow-[0_14px_30px_rgba(84,28,44,0.10)] dark:border-border dark:to-card"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#541C2C] via-[#C9A24B] to-[#E6CB88]"
              />
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 text-[11px] font-semibold tracking-[0.13em] break-words text-muted-foreground uppercase">
                  {kpi.label}
                </p>
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
                    kpi.accentClassName
                  )}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              </div>
              <p className="mt-3 font-serif text-3xl font-bold break-words text-foreground">
                {kpi.value}
              </p>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                {kpi.note}
              </p>
            </motion.article>
          )
        })}
      </section>

      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.16, ease: "easeOut" }}
        className="min-w-0 rounded-2xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.04)] sm:p-6 dark:border-border"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
              6-Month Performance
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-foreground sm:text-[22px]">
              Monthly Revenue (USD)
            </h2>
          </div>
          {peakMonth && peakMonth.amount > 0 && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                Peak Month · {peakMonth.month}
              </p>
              <p className="mt-0.5 font-serif text-lg font-bold text-[#541C2C] dark:text-[#D4B05E]">
                {formatUsd(peakMonth.amount)}
              </p>
            </div>
          )}
        </div>

        {chartTotal > 0 ? (
          <div className="mt-7 grid h-64 grid-cols-6 items-end gap-2 border-b border-[#E5D8C8] px-1 sm:gap-5 sm:px-4 dark:border-border">
            {monthlyRevenue.map((point, index) => {
              const heightPercent =
                point.amount > 0
                  ? Math.max(Math.round((point.amount / maxBarAmount) * 100), 8)
                  : 2
              const isPeak = peakMonth?.month === point.month && point.amount > 0
              const isRecent = index >= monthlyRevenue.length - 3
              return (
                <div
                  key={point.month}
                  className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-semibold whitespace-nowrap text-muted-foreground">
                    {formatCompactUsd(point.amount)}
                  </span>
                  <motion.div
                    initial={reduceMotion ? false : { height: 0, opacity: 0.45 }}
                    animate={{ height: `${heightPercent}%`, opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: reduceMotion ? 0 : 0.2 + index * 0.06,
                      ease: "easeOut",
                    }}
                    className={cn(
                      "w-full max-w-14 rounded-t-md",
                      isPeak
                        ? "bg-[#541C2C] dark:bg-[#8C2F49]"
                        : isRecent
                          ? "bg-[#C9A24B]"
                          : "bg-[#E7DED2] dark:bg-[#3A242B]"
                    )}
                  />
                  <span className="pb-2 text-xs font-medium text-muted-foreground">
                    {point.shortMonth}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="my-6 flex min-h-52 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
              <BarChart3 aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 font-serif text-base font-semibold text-foreground">
              No settled revenue yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Monthly payout bars will appear here once completed events are
              paid through Secure Checkout.
            </p>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Settled post-event payouts via Secure Checkout</span>
          <span className="font-semibold text-foreground">
            Total: {formatUsd(chartTotal)}
          </span>
        </div>
      </motion.section>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.22, ease: "easeOut" }}
        className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
      >
        <div
          className="flex flex-wrap gap-2"
          role="tablist"
          aria-label="Payment view"
        >
          {tabs.map((tab) => (
            <motion.button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={activeView === tab.value}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              onClick={() => setValue("view", tab.value)}
              className={cn(
                "inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold whitespace-nowrap transition-colors",
                activeView === tab.value
                  ? "border-[#541C2C] bg-[#541C2C] text-white dark:border-[#7D2940] dark:bg-[#7D2940]"
                  : "border-[#E5D8C8] bg-card text-foreground hover:bg-[#FAF5ED] dark:border-border dark:hover:bg-secondary"
              )}
            >
              {tab.label} ({tab.count})
            </motion.button>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1 lg:w-80">
            <span className="sr-only">Search payments</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              value={values.search}
              onChange={(event) => setValue("search", event.target.value)}
              placeholder="Search customer, package, or booking..."
              className="h-10 w-full min-w-0 rounded-full border border-[#E5D8C8] bg-card pr-4 pl-10 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#C9A24B] focus:ring-2 focus:ring-[#C9A24B]/25 dark:border-border"
            />
          </label>
          {(values.search || activeView !== "all") && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 shrink-0 rounded-full border border-[#E5D8C8] bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-[#FAF5ED] dark:border-border dark:hover:bg-secondary"
            >
              Clear Filters
            </button>
          )}
        </div>
      </motion.div>

      {showAwaiting && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.26, ease: "easeOut" }}
          className="min-w-0 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-card shadow-[0_1px_2px_rgba(53,18,30,0.04)] dark:border-border"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D6] px-5 py-4 dark:border-border">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
                Completed Events
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold text-foreground">
                Awaiting Customer Payment
              </h2>
            </div>
            <span className="rounded-full bg-[#C9A24B]/18 px-3 py-1 text-xs font-semibold text-[#7A5A1A] dark:text-[#E6CB88]">
              {formatUsd(awaitingTotal)} due
            </span>
          </div>

          {visibleAwaiting.length > 0 ? (
            <div className="divide-y divide-[#EDE3D6] dark:divide-border">
              {visibleAwaiting.map((booking, index) => (
                <motion.div
                  key={booking._id}
                  initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: reduceMotion ? 0 : Math.min(index, 5) * 0.05,
                    ease: "easeOut",
                  }}
                  className="flex min-w-0 flex-col gap-4 px-5 py-4 transition-colors hover:bg-[#FAF5ED]/70 sm:flex-row sm:items-center dark:hover:bg-secondary/40"
                >
                  <CustomerAvatar
                    name={booking.customerName}
                    image={booking.customerImage}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-serif text-[15px] font-bold break-words text-foreground">
                      {booking.customerName}
                    </p>
                    <p className="mt-1 text-xs leading-5 break-words text-muted-foreground">
                      {booking.bookingId} · {booking.packageName} ·{" "}
                      {formatDate(booking.eventDate)}
                    </p>
                    <p className="mt-0.5 text-xs leading-5 break-words text-muted-foreground">
                      {booking.guests} guests
                      {booking.venue ? ` · ${booking.venue}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-3 sm:justify-end">
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                      Awaiting Payment
                    </span>
                    <span className="font-serif text-lg font-bold text-foreground">
                      {formatUsd(booking.totalPrice)}
                    </span>
                    <motion.span
                      whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                    >
                      <Link
                        href={`/dashboard/manager/bookings/${booking._id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#541C2C] px-3.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#421522] dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View
                      </Link>
                    </motion.span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="px-5 py-10 text-center">
              <p className="font-serif text-base font-semibold text-foreground">
                {searchText
                  ? "No awaiting payments match your search"
                  : "No payment is waiting"}
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                Completed events will appear here until the customer pays in
                full through Secure Checkout.
              </p>
            </div>
          )}
        </motion.section>
      )}

      {showReceived && (
        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
          className="min-w-0 overflow-hidden rounded-2xl border border-[#E5D8C8] bg-card shadow-[0_1px_2px_rgba(53,18,30,0.04)] dark:border-border"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE3D6] px-5 py-4 dark:border-border">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
                Settled Payouts
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold text-foreground">
                Received Payments
              </h2>
            </div>
            <span className="rounded-full bg-emerald-600/12 px-3 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
              {paidPayments.length} paid
            </span>
          </div>

          {visiblePayments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#EDE3D6] bg-[#FAF5ED]/80 text-[11px] tracking-[0.12em] text-muted-foreground uppercase dark:border-border dark:bg-secondary/40">
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">
                      Customer &amp; Package
                    </th>
                    <th className="px-5 py-3 font-semibold">Booking</th>
                    <th className="px-5 py-3 font-semibold">Transaction</th>
                    <th className="px-5 py-3 font-semibold">Method</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Amount
                    </th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDE3D6] dark:divide-border">
                  {visiblePayments.map((payment, index) => {
                    const booking = bookingById.get(payment.bookingId)
                    const customerName =
                      booking?.customerName ||
                      payment.customerEmail ||
                      "BANQUORA Customer"
                    return (
                      <motion.tr
                        key={payment._id}
                        initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.35,
                          delay: reduceMotion
                            ? 0
                            : Math.min(index, 5) * 0.04,
                          ease: "easeOut",
                        }}
                        className="align-top transition-colors hover:bg-[#FAF5ED]/70 dark:hover:bg-secondary/40"
                      >
                        <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                          {formatDate(payment.paidAt || payment.createdAt)}
                        </td>
                        <td className="max-w-72 px-5 py-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <CustomerAvatar
                              name={customerName}
                              image={booking?.customerImage}
                            />
                            <div className="min-w-0">
                              <p className="font-serif font-bold break-words text-foreground">
                                {customerName}
                              </p>
                              <p className="mt-0.5 text-xs leading-5 break-words text-muted-foreground">
                                {payment.serviceName ||
                                  booking?.packageName ||
                                  "BANQUORA Catering"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 break-words text-muted-foreground">
                          {payment.bookingCode ||
                            booking?.bookingId ||
                            payment.bookingId}
                        </td>
                        <td className="max-w-48 px-5 py-4 text-xs break-all text-muted-foreground">
                          {payment.transactionId}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-muted-foreground">
                          Card Payment
                        </td>
                        <td className="px-5 py-4 text-right font-serif text-base font-bold whitespace-nowrap text-foreground">
                          {formatUsd(payment.amount)}
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                            Paid
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/dashboard/manager/bookings/${payment.bookingId}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#D8C7B2] px-3.5 text-xs font-semibold whitespace-nowrap text-foreground transition-colors hover:bg-[#FAF5ED] dark:border-border dark:hover:bg-secondary"
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            View
                          </Link>
                        </td>
                      </motion.tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-10 text-center">
              <p className="font-serif text-base font-semibold text-foreground">
                {searchText
                  ? "No received payments match your search"
                  : "No received payments yet"}
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                Complete an event and the customer&apos;s verified Card
                Payment will appear here.
              </p>
            </div>
          )}
        </motion.section>
      )}
    </div>
  )
}
