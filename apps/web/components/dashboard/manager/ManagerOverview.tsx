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

export interface ManagerOverviewData {
  businessName?: string
  totalPackages: number
  monthlyRevenue: MonthlyRevenuePoint[]
  bookings: ManagerBookingItem[]
}

const EMPTY_OVERVIEW_DATA: ManagerOverviewData = {
  totalPackages: 0,
  monthlyRevenue: [],
  bookings: [],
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

interface ManagerOverviewProps {
  initialData?: ManagerOverviewData
}

export function ManagerOverview({
  initialData = EMPTY_OVERVIEW_DATA,
}: ManagerOverviewProps) {
  const { data: session } = useSession()
  const toast = useToast()

  const [bookings, setBookings] = React.useState<ManagerBookingItem[]>(
    initialData.bookings
  )

  const businessTitle =
    initialData.businessName || session?.user?.name || "Catering Partner"

  const pendingRequests = bookings.filter((b) => b.status === "Pending")
  const activeConfirmed = bookings.filter(
    (b) =>
      b.status === "Confirmed" ||
      b.status === "Preparation" ||
      b.status === "In Progress"
  )
  const completedEvents = bookings.filter((b) => b.status === "Completed")

  const paidRevenue = bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + b.guests * b.pricePerPerson, 0)

  const awaitingPayment = bookings
    .filter((b) => b.status === "Completed" && b.paymentStatus !== "Paid")
    .reduce((sum, b) => sum + b.guests * b.pricePerPerson, 0)

  function handleAcceptBooking(bookingId: string) {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId ? { ...item, status: "Confirmed" } : item
      )
    )
    toast.success("Booking request accepted.")
  }

  function handleRejectBooking(bookingId: string) {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId ? { ...item, status: "Rejected" } : item
      )
    )
    toast.success("Booking request declined.")
  }

  function handleAdvanceStage(bookingId: string) {
    let nextLabel: BookingStage | null = null
    setBookings((prev) =>
      prev.map((item) => {
        if (item.id !== bookingId) return item
        const nextStage = NEXT_STAGE_MAP[item.status]
        if (!nextStage) return item
        nextLabel = nextStage
        return { ...item, status: nextStage }
      })
    )
    if (nextLabel) {
      toast.success(`Event stage updated to ${nextLabel}.`)
    }
  }

  const kpiCards = [
    {
      label: "Total Packages",
      value: String(initialData.totalPackages),
      icon: UtensilsCrossed,
      accent: false,
    },
    {
      label: "Booking Requests",
      value: String(pendingRequests.length),
      icon: Inbox,
      accent: false,
    },
    {
      label: "Confirmed Bookings",
      value: String(activeConfirmed.length),
      icon: CalendarCheck,
      accent: false,
    },
    {
      label: "Completed Events",
      value: String(completedEvents.length),
      icon: CheckCircle2,
      accent: false,
    },
    {
      label: "Total Revenue Received",
      value: formatUsd(paidRevenue),
      icon: Wallet,
      accent: false,
    },
    {
      label: "Awaiting Payment",
      value: formatUsd(awaitingPayment),
      icon: Clock,
      accent: true,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Page Header */}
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
          href="/dashboard/manager/packages/create"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 w-fit gap-2 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold text-white hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
          )}
        >
          <Plus aria-hidden="true" className="size-4" />
          <span>New Package</span>
        </Link>
      </div>

      {/* 6 KPI Stat Cards — grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="flex flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-2xs sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {card.label}
                </p>
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-secondary/70 text-[#541C2C] dark:text-[#D4B05E]">
                  <Icon aria-hidden="true" className="size-4" />
                </span>
              </div>
              <p
                className={cn(
                  "mt-4 font-serif text-2xl font-bold tracking-tight sm:text-3xl",
                  card.accent
                    ? "text-[#541C2C] dark:text-[#D4B05E]"
                    : "text-foreground"
                )}
              >
                {card.value}
              </p>
            </div>
          )
        })}
      </section>

      <ManagerRevenueAndRequests
        monthlyRevenue={initialData.monthlyRevenue}
        paidRevenue={paidRevenue}
        pendingRequests={pendingRequests}
        onAcceptBooking={handleAcceptBooking}
      />

      <ManagerBookingsSection
        bookings={bookings}
        activeConfirmed={activeConfirmed}
        onAcceptBooking={handleAcceptBooking}
        onRejectBooking={handleRejectBooking}
        onAdvanceStage={handleAdvanceStage}
      />
    </div>
  )
}
