"use client"

// Manager Confirmed Events — dynamic, server data.
// Ekhane thekei stage update hoy:
// Confirmed -> Preparation -> In Progress -> Completed.
// Completed dile customer-er Pay button khulbe.

import * as React from "react"
import Link from "next/link"
import { CalendarCheck, Check, Eye } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { useToast } from "@/components/shared/toast"
import type { Booking, BookingStatus } from "@/lib/api-types"
import {
  getManagerBookings,
  updateBookingStatus,
} from "@/lib/services/bookings-api"

const NEXT_STAGE: Partial<Record<BookingStatus, BookingStatus>> = {
  Confirmed: "Preparation",
  Preparation: "In Progress",
  "In Progress": "Completed",
}

const STATUS_BADGE_STYLES: Partial<Record<BookingStatus, string>> = {
  Confirmed:
    "bg-[#C9A24B]/15 text-[#7A5D1A] dark:bg-[#C9A24B]/20 dark:text-[#E5C77B]",
  Preparation:
    "bg-blue-100/80 text-blue-900 dark:bg-blue-950/60 dark:text-blue-300",
  "In Progress":
    "bg-purple-100/80 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300",
  Completed:
    "bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300",
}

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

export function ManagerEventsView() {
  const toast = useToast()
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)

  const loadBookings = React.useCallback(async () => {
    try {
      const data = await getManagerBookings()
      setBookings(data)
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load events."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadBookings()
  }, [loadBookings])

  async function handleAdvanceStage(booking: Booking) {
    const nextStage = NEXT_STAGE[booking.status]
    if (!nextStage || updatingId === booking._id) return

    const previous = bookings
    setUpdatingId(booking._id)
    // Age UI-te dekhai, server fail korle ager obosthay fire jai.
    setBookings((prev) =>
      prev.map((item) =>
        item._id === booking._id
          ? { ...item, status: nextStage, bookingStatus: nextStage }
          : item
      )
    )
    try {
      const updated = await updateBookingStatus(booking._id, nextStage)
      setBookings((prev) =>
        prev.map((item) => (item._id === booking._id ? updated : item))
      )
      toast.success(
        nextStage === "Completed"
          ? `Booking ${booking.bookingId} completed. Customer can now pay.`
          : `Booking ${booking.bookingId} updated to ${nextStage}.`
      )
    } catch (error) {
      setBookings(previous)
      toast.error(
        error instanceof Error ? error.message : "Could not update stage."
      )
    } finally {
      setUpdatingId(null)
    }
  }

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-muted" />
  }

  if (loadError) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="Could not load events"
        description={loadError}
      />
    )
  }

  // Accept kora event gula, event date onujayi sajano.
  const events = bookings
    .filter((booking) =>
      ["Confirmed", "Preparation", "In Progress", "Completed"].includes(
        booking.status
      )
    )
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    )

  if (events.length === 0) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="No confirmed events yet"
        description="Accept a booking request and the event will appear here."
      />
    )
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs tracking-wide text-muted-foreground uppercase">
            <tr>
              <th className="px-5 py-3 font-semibold">Customer</th>
              <th className="px-5 py-3 font-semibold">Package</th>
              <th className="px-5 py-3 font-semibold">Event Date</th>
              <th className="px-5 py-3 font-semibold">Guests</th>
              <th className="px-5 py-3 font-semibold">Total (USD)</th>
              <th className="px-5 py-3 font-semibold">Stage</th>
              <th className="px-5 py-3 font-semibold">Payment</th>
              <th className="px-5 py-3 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {events.map((booking) => {
              const nextStage = NEXT_STAGE[booking.status]
              return (
                <tr key={booking._id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold break-words">
                      {booking.customerName}
                    </p>
                    <p className="text-xs break-all text-muted-foreground">
                      {booking.bookingId}
                    </p>
                  </td>
                  <td className="px-5 py-4 break-words">
                    {booking.packageName}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {formatDate(booking.eventDate)}
                  </td>
                  <td className="px-5 py-4">{booking.guests}</td>
                  <td className="px-5 py-4 font-semibold">
                    {formatUsd(booking.totalPrice)}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
                        STATUS_BADGE_STYLES[booking.status]
                      )}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {booking.paymentStatus === "Paid" ? (
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        Paid
                      </span>
                    ) : booking.status === "Completed" ? (
                      <span className="font-semibold text-amber-700 dark:text-amber-300">
                        Awaiting Payment
                      </span>
                    ) : (
                      <span className="text-muted-foreground">Unpaid</span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-nowrap items-center gap-1.5">
                      <Link
                        href={`/dashboard/manager/bookings/${booking._id}`}
                        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-border px-2.5 text-xs font-semibold whitespace-nowrap hover:bg-muted"
                      >
                        <Eye aria-hidden="true" className="size-3.5" />
                        View Details
                      </Link>
                      {nextStage && (
                        <button
                          type="button"
                          disabled={updatingId === booking._id}
                          onClick={() => void handleAdvanceStage(booking)}
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg bg-[#541C2C] px-2.5 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#6A2438] disabled:opacity-50"
                        >
                          <Check aria-hidden="true" className="size-3.5" />
                          {updatingId === booking._id
                            ? "Updating…"
                            : `Update Stage to ${nextStage}`}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
