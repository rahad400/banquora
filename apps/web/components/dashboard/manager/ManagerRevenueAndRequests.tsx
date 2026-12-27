"use client"

import * as React from "react"
import { BarChart3, Inbox } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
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

interface ManagerRevenueAndRequestsProps {
  monthlyRevenue: MonthlyRevenuePoint[]
  paidRevenue: number
  pendingRequests: ManagerBookingItem[]
  onAcceptBooking: (bookingId: string) => void
}

export function ManagerRevenueAndRequests({
  monthlyRevenue,
  paidRevenue,
  pendingRequests,
  onAcceptBooking,
}: ManagerRevenueAndRequestsProps) {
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
    <section className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Monthly Revenue Chart (lg:col-span-2) */}
      <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
              6-Month Performance
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-bold text-foreground">
              Monthly Revenue (USD)
            </h2>
          </div>

          {peakMonth && peakMonth.amount > 0 && (
            <div className="text-right">
              <p className="text-xs text-muted-foreground">
                Peak Month · {peakMonth.month}
              </p>
              <p className="font-serif text-base font-bold text-[#541C2C] dark:text-[#D4B05E]">
                {formatUsd(peakMonth.amount)}
              </p>
            </div>
          )}
        </div>

        {monthlyRevenue.length > 0 && totalChartRevenue > 0 ? (
          <div className="mt-6 flex h-56 items-end justify-between gap-3 border-b border-border pb-3 sm:gap-5">
            {monthlyRevenue.map((point, index) => {
              const heightPercent = Math.max(
                Math.round((point.amount / maxBarAmount) * 100),
                8
              )
              const isPeak = peakMonth?.month === point.month
              const isRecent = index >= monthlyRevenue.length - 3

              return (
                <div
                  key={point.month}
                  className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {formatUsd(point.amount)}
                  </span>
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={cn(
                      "w-full max-w-12 rounded-t-lg transition-all",
                      isPeak
                        ? "bg-[#541C2C] dark:bg-[#8C2F49]"
                        : isRecent
                          ? "bg-[#C9A24B]"
                          : "bg-[#E4DDD3] dark:bg-[#3A242B]"
                    )}
                  />
                  <span className="text-xs font-medium text-muted-foreground">
                    {point.month.split(" ")[0]}
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="my-6 flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-border bg-background/60 px-4 py-8 text-center">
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
      </div>

      {/* Recent Requests Side Panel (lg:col-span-1) */}
      <div className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-2xs">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
              Action Needed
            </p>
            <h2 className="mt-0.5 font-serif text-lg font-bold text-foreground">
              Recent Requests
            </h2>
          </div>
          <span className="inline-flex shrink-0 rounded-full bg-[#C9A24B]/15 px-2.5 py-1 text-xs font-semibold text-[#7A5A1A] dark:text-[#E6CB88]">
            {pendingRequests.length} Pending
          </span>
        </div>

        {pendingRequests.length > 0 ? (
          <div className="mt-4 divide-y divide-border">
            {pendingRequests.slice(0, 4).map((request) => {
              const total = request.guests * request.pricePerPerson
              return (
                <div
                  key={request.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="font-serif text-sm font-bold text-foreground">
                      {request.customerName}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {request.packageName} · {request.eventDate}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[#541C2C] dark:text-[#D4B05E]">
                      {request.guests} guests · {formatUsd(total)} (
                      {formatUsd(request.pricePerPerson)}/guest)
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onAcceptBooking(request.id)}
                    className="h-8 shrink-0 rounded-lg bg-[#541C2C] px-3 text-xs font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED]"
                  >
                    Accept
                  </Button>
                </div>
              )
            })}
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
      </div>
    </section>
  )
}
