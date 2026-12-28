"use client"

import * as React from "react"
import Link from "next/link"
import { BarChart3, Eye, Inbox } from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import type {
  ManagerBookingItem,
  MonthlyRevenuePoint,
} from "./ManagerOverview"

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatCompactUsd(amount: number): string {
  if (amount >= 1000) {
    const compact = amount / 1000
    return `$${compact.toFixed(compact >= 10 ? 1 : 1).replace(/\.0$/, "")}k`
  }
  return formatUsd(amount)
}

// Customer-er photo thakle photo, na thakle naam-er initials circle.
function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "C"
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}

function CustomerAvatar({ request }: { request: ManagerBookingItem }) {
  const [photoFailed, setPhotoFailed] = React.useState(false)

  if (request.customerImage && !photoFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={request.customerImage}
        alt={request.customerName}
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
      {getInitials(request.customerName)}
    </span>
  )
}

interface ManagerRevenueAndRequestsProps {
  monthlyRevenue: MonthlyRevenuePoint[]
  paidRevenue: number
  pendingRequests: ManagerBookingItem[]
}

export function ManagerRevenueAndRequests({
  monthlyRevenue,
  paidRevenue,
  pendingRequests,
}: ManagerRevenueAndRequestsProps) {
  const reduceMotion = useReducedMotion()
  const totalChartRevenue = monthlyRevenue.reduce(
    (sum, item) => sum + item.amount,
    0
  )
  const peakMonth = monthlyRevenue.reduce<MonthlyRevenuePoint | null>(
    (peak, current) => {
      if (!peak || current.amount > peak.amount) return current
      return peak
    },
    null
  )
  const maxBarAmount = Math.max(...monthlyRevenue.map((item) => item.amount), 1)

  return (
    <section className="grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.12, ease: "easeOut" }}
        className="flex min-w-0 flex-col rounded-xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.04)] sm:p-6 dark:border-border"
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

        {monthlyRevenue.length > 0 && totalChartRevenue > 0 ? (
          <div className="mt-7 grid h-64 grid-cols-6 items-end gap-2 border-b border-[#E5D8C8] px-1 sm:gap-5 sm:px-4 dark:border-border">
            {monthlyRevenue.map((point, index) => {
              const heightPercent =
                point.amount > 0
                  ? Math.max(
                      Math.round((point.amount / maxBarAmount) * 100),
                      8
                    )
                  : 2
              const isPeak =
                peakMonth?.month === point.month && point.amount > 0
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
                    initial={
                      reduceMotion ? false : { height: 0, opacity: 0.45 }
                    }
                    animate={{ height: `${heightPercent}%`, opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: reduceMotion ? 0 : 0.18 + index * 0.06,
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
                    {point.month.split(" ")[0]}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="my-6 flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
              <BarChart3 aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 font-serif text-base font-semibold text-foreground">
              No settled revenue yet
            </p>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Monthly payout bars will appear here automatically once completed
              events are paid via Secure Checkout.
            </p>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Settled post-event payouts via Secure Checkout</span>
          <span className="font-semibold text-foreground">
            Total: {formatUsd(totalChartRevenue || paidRevenue)}
          </span>
        </div>
      </motion.div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.18, ease: "easeOut" }}
        className="flex min-w-0 flex-col rounded-xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.04)] sm:p-6 dark:border-border"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
              Action Needed
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-foreground sm:text-[22px]">
              Recent Requests
            </h2>
          </div>
          <span className="inline-flex shrink-0 rounded-full bg-[#C9A24B]/18 px-2.5 py-1 text-xs font-semibold text-[#7A5A1A] dark:text-[#E6CB88]">
            {pendingRequests.length} Pending
          </span>
        </div>

        {pendingRequests.length > 0 ? (
          <div className="mt-3 divide-y divide-[#EDE3D6] dark:divide-border">
            {pendingRequests.slice(0, 4).map((request, index) => (
              <motion.div
                key={request.id}
                initial={reduceMotion ? false : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.4,
                  delay: reduceMotion ? 0 : 0.24 + index * 0.06,
                  ease: "easeOut",
                }}
                className="flex min-w-0 items-center gap-3 py-4 first:pt-3 last:pb-0"
              >
                <CustomerAvatar request={request} />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[15px] leading-snug font-bold break-words text-foreground">
                    {request.customerName}
                  </p>
                  <p className="mt-1 text-xs leading-5 break-words text-muted-foreground">
                    {request.packageName} · {request.eventDate}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold text-[#541C2C] dark:text-[#D4B05E]">
                    {request.guests} guests · {formatUsd(request.totalAmount)}
                  </p>
                </div>
                <motion.div
                  whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                  className="shrink-0"
                >
                  <Link
                    href={`/dashboard/manager/bookings/${request.id}`}
                    aria-label={`View booking details for ${request.customerName}`}
                    className={cn(
                      buttonVariants({ variant: "default", size: "sm" }),
                      "h-8 gap-1.5 rounded-md bg-[#541C2C] px-3.5 text-xs font-semibold whitespace-nowrap text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
                    )}
                  >
                    <Eye aria-hidden="true" className="size-3.5" />
                    View
                  </Link>
                </motion.div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-secondary text-[#541C2C] dark:text-[#D4B05E]">
              <Inbox aria-hidden="true" className="size-5" />
            </span>
            <p className="mt-3 font-serif text-base font-semibold text-foreground">
              No pending requests
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              New client booking requests awaiting your approval will show up
              here.
            </p>
          </div>
        )}
      </motion.div>
    </section>
  )
}
