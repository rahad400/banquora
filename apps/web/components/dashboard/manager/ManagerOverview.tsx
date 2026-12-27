"use client"

import * as React from "react"
import Link from "next/link"
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Inbox,
  Plus,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"
import { buttonVariants } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useToast } from "@/components/shared/toast"
import { useSession } from "@/lib/auth-client"
import type { Booking } from "@/lib/api-types"
import {
  getManagerBookings,
  updateBookingStatus,
} from "@/lib/services/bookings-api"
import { getManagerDashboard } from "@/lib/services/dashboard-api"
import { getProfile } from "@/lib/services/profile-api"
import { getServices } from "@/lib/services/services-api"
import { ManagerBookingsSection } from "./ManagerBookingsSection"
import { ManagerRevenueAndRequests } from "./ManagerRevenueAndRequests"

export type BookingStage =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled"

export type PaymentStatus =
  "Unpaid" | "Paid" | "Pending" | "Failed" | "Refunded"

export interface MonthlyRevenuePoint {
  month: string
  amount: number
}

export interface ManagerBookingItem {
  id: string
  bookingCode: string
  customerName: string
  packageName: string
  packageImage?: string
  venue: string
  eventDate: string
  eventTime?: string
  guests: number
  pricePerPerson: number
  status: BookingStage
  paymentStatus: PaymentStatus
}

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

function formatEventDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)
}

// Last 6 month-er chart point. Payment na thakle 0 — fake revenue na.
function buildMonthlyRevenue(
  rows: { _id: { year: number; month: number }; revenue: number }[]
): MonthlyRevenuePoint[] {
  const points: MonthlyRevenuePoint[] = []
  const now = new Date()
  for (let offset = 5; offset >= 0; offset--) {
    const date = new Date(now.getFullYear(), now.getMonth() - offset, 1)
    const row = rows.find(
      (item) =>
        item._id.year === date.getFullYear() &&
        item._id.month === date.getMonth() + 1
    )
    points.push({
      month: new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
      }).format(date),
      amount: row?.revenue ?? 0,
    })
  }
  return points
}

function mapBooking(
  booking: Booking,
  imageByServiceId: Map<string, string>
): ManagerBookingItem {
  return {
    id: booking._id,
    bookingCode: booking.bookingId,
    customerName: booking.customerName || booking.customerEmail,
    packageName: booking.packageName || booking.serviceName,
    packageImage: imageByServiceId.get(booking.serviceId),
    venue: booking.venue || booking.eventLocation || "Location to confirm",
    eventDate: formatEventDate(booking.eventDate),
    guests: booking.guests || booking.totalGuests,
    pricePerPerson: booking.pricePerPerson,
    status: booking.status || booking.bookingStatus,
    paymentStatus:
      booking.paymentStatus === "Paid"
        ? "Paid"
        : booking.paymentStatus === "Failed"
          ? "Failed"
          : booking.paymentStatus === "Refunded"
            ? "Refunded"
            : "Unpaid",
  }
}

export function ManagerOverview() {
  const { data: session } = useSession()
  const toast = useToast()
  const [businessName, setBusinessName] = React.useState("")
  const [totalPackages, setTotalPackages] = React.useState(0)
  const [totalRevenue, setTotalRevenue] = React.useState(0)
  const [monthlyRevenue, setMonthlyRevenue] = React.useState<
    MonthlyRevenuePoint[]
  >([])
  const [bookings, setBookings] = React.useState<ManagerBookingItem[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)

  const loadOverview = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    const [dashboardResult, bookingsResult, profileResult, servicesResult] =
      await Promise.allSettled([
        getManagerDashboard(),
        getManagerBookings(),
        getProfile(),
        getServices(),
      ])
    if (dashboardResult.status === "fulfilled") {
      setTotalPackages(dashboardResult.value.totalPackages)
      setTotalRevenue(dashboardResult.value.totalRevenueReceived)
      setMonthlyRevenue(
        buildMonthlyRevenue(dashboardResult.value.monthlyRevenue)
      )
    } else {
      setMonthlyRevenue(buildMonthlyRevenue([]))
    }
    if (profileResult.status === "fulfilled") {
      setBusinessName(profileResult.value.businessName ?? "")
    }
    const imageByServiceId = new Map<string, string>()
    if (servicesResult.status === "fulfilled") {
      for (const service of servicesResult.value) {
        if (service.imageUrl) {
          imageByServiceId.set(service._id, service.imageUrl)
        }
      }
      if (dashboardResult.status !== "fulfilled") {
        const ownEmail = session?.user?.email
        setTotalPackages(
          servicesResult.value.filter(
            (service) => !ownEmail || service.managerEmail === ownEmail
          ).length
        )
      }
    }
    if (bookingsResult.status === "fulfilled") {
      setBookings(
        bookingsResult.value.map((booking) =>
          mapBooking(booking, imageByServiceId)
        )
      )
    } else {
      setBookings([])
      setLoadError(
        bookingsResult.reason instanceof Error
          ? bookingsResult.reason.message
          : "Could not load your bookings."
      )
    }
    setIsLoading(false)
  }, [session?.user?.email])

  React.useEffect(() => {
    void loadOverview()
  }, [loadOverview])

  const businessTitle = businessName || session?.user?.name || "Catering Partner"
  const pendingRequests = bookings.filter((b) => b.status === "Pending")
  const activeConfirmed = bookings.filter(
    (b) =>
      b.status === "Confirmed" ||
      b.status === "Preparation" ||
      b.status === "In Progress"
  )
  const completedEvents = bookings.filter((b) => b.status === "Completed")
  const awaitingPayment = completedEvents
    .filter((b) => b.paymentStatus !== "Paid")
    .reduce((sum, b) => sum + b.guests * b.pricePerPerson, 0)

  async function changeStatus(
    bookingId: string,
    nextStatus: BookingStage,
    successMessage: string
  ) {
    if (updatingId) return
    const previous = bookings
    setUpdatingId(bookingId)
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId ? { ...item, status: nextStatus } : item
      )
    )
    try {
      await updateBookingStatus(bookingId, nextStatus)
      toast.success(successMessage)
    } catch (error) {
      setBookings(previous)
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update booking status."
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const kpiCards = [
    { label: "Total Packages", value: String(totalPackages), icon: UtensilsCrossed, accent: false },
    { label: "Booking Requests", value: String(pendingRequests.length), icon: Inbox, accent: false },
    { label: "Confirmed Bookings", value: String(activeConfirmed.length), icon: CalendarCheck, accent: false },
    { label: "Completed Events", value: String(completedEvents.length), icon: CheckCircle2, accent: false },
    { label: "Total Revenue Received", value: formatUsd(totalRevenue), icon: Wallet, accent: false },
    { label: "Awaiting Payment", value: formatUsd(awaitingPayment), icon: Clock, accent: true },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.14em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
            Catering Partner Overview
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {businessTitle}
          </h1>
        </div>
        <Link
          href="/dashboard/manager/services/create"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 w-fit gap-2 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
          )}
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>New Package</span>
        </Link>
      </div>

      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
          <span>{loadError}</span>
          <button type="button" onClick={() => void loadOverview()} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div key={card.label} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-2xs sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">{card.label}</p>
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/70 text-[#541C2C] dark:text-[#D4B05E]">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </div>
              <p className={cn("mt-4 font-serif text-2xl font-bold tracking-tight sm:text-3xl", card.accent ? "text-[#541C2C] dark:text-[#D4B05E]" : "text-foreground")}>
                {isLoading ? "—" : card.value}
              </p>
            </div>
          )
        })}
      </section>

      <ManagerRevenueAndRequests
        monthlyRevenue={monthlyRevenue}
        paidRevenue={totalRevenue}
        pendingRequests={pendingRequests}
        onAcceptBooking={(id) => void changeStatus(id, "Confirmed", "Booking request accepted.")}
      />

      <ManagerBookingsSection
        activeConfirmed={activeConfirmed}
        onAdvanceStage={(id) => {
          const booking = bookings.find((item) => item.id === id)
          const nextStage = booking ? NEXT_STAGE_MAP[booking.status] : undefined
          if (nextStage) {
            void changeStatus(id, nextStage, `Event stage updated to ${nextStage}.`)
          }
        }}
      />
    </div>
  )
}
