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
import { motion, useReducedMotion } from "motion/react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"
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
  customerImage?: string
  packageName: string
  packageImage?: string
  venue: string
  eventDate: string
  eventDateValue: string
  createdAt: string
  eventTime?: string
  guests: number
  pricePerPerson: number
  totalAmount: number
  status: BookingStage
  paymentStatus: PaymentStatus
}

interface ConfirmAction {
  booking: ManagerBookingItem
  nextStatus: BookingStage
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
  const guests = booking.guests || booking.totalGuests
  return {
    id: booking._id,
    bookingCode: booking.bookingId,
    customerName: booking.customerName || booking.customerEmail,
    customerImage: booking.customerImage,
    packageName: booking.packageName || booking.serviceName,
    packageImage: imageByServiceId.get(booking.serviceId),
    venue: booking.venue || booking.eventLocation || "Location to confirm",
    eventDate: formatEventDate(booking.eventDate),
    eventDateValue: booking.eventDate,
    createdAt: booking.createdAt,
    guests,
    pricePerPerson: booking.pricePerPerson,
    totalAmount: booking.totalAmount || guests * booking.pricePerPerson,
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


// Count-up number for KPI cards. Easy logic: animate 0 -> value once.
function AnimatedKpiValue({
  value,
  format,
  reduceMotion,
}: {
  value: number
  format: (amount: number) => string
  reduceMotion: boolean | null
}) {
  const [shown, setShown] = React.useState(reduceMotion ? value : 0)

  React.useEffect(() => {
    if (reduceMotion) {
      setShown(value)
      return
    }
    let frame = 0
    const start = performance.now()
    const duration = 900
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1)
      // ease-out so the number slows down near the end
      const eased = 1 - Math.pow(1 - progress, 3)
      setShown(Math.round(value * eased))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value, reduceMotion])

  return <>{format(shown)}</>
}

export function ManagerOverview() {
  const { data: session } = useSession()
  const toast = useToast()
  const reduceMotion = useReducedMotion()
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
  const [confirmAction, setConfirmAction] =
    React.useState<ConfirmAction | null>(null)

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
  const pendingRequests = bookings
    .filter((booking) => booking.status === "Pending")
    .sort(
      (first, second) =>
        new Date(second.createdAt).getTime() -
        new Date(first.createdAt).getTime()
    )
  const activeConfirmed = bookings
    .filter(
      (booking) =>
        booking.status === "Confirmed" ||
        booking.status === "Preparation" ||
        booking.status === "In Progress"
    )
    .sort(
      (first, second) =>
        new Date(first.eventDateValue).getTime() -
        new Date(second.eventDateValue).getTime()
    )
  const completedEvents = bookings.filter(
    (booking) => booking.status === "Completed"
  )
  const awaitingPayment = completedEvents
    .filter((booking) => booking.paymentStatus !== "Paid")
    .reduce((sum, booking) => sum + booking.totalAmount, 0)

  async function changeStatus(action: ConfirmAction) {
    if (updatingId) return
    const { booking, nextStatus } = action
    const previous = bookings
    setUpdatingId(booking.id)
    setBookings((current) =>
      current.map((item) =>
        item.id === booking.id ? { ...item, status: nextStatus } : item
      )
    )
    try {
      await updateBookingStatus(booking.id, nextStatus)
      toast.success(`Event stage updated to ${nextStatus}.`)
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
    {
      label: "Total Packages",
      value: totalPackages,
      format: (amount: number) => String(amount),
      icon: UtensilsCrossed,
      iconClass: "bg-[#541C2C]/8 text-[#541C2C] dark:text-[#E6CB88]",
      accent: false,
    },
    {
      label: "Booking Requests",
      value: pendingRequests.length,
      format: (amount: number) => String(amount),
      icon: Inbox,
      iconClass: "bg-[#C9A24B]/18 text-[#7A5A1A] dark:text-[#E6CB88]",
      accent: false,
    },
    {
      label: "Confirmed Bookings",
      value: activeConfirmed.length,
      format: (amount: number) => String(amount),
      icon: CalendarCheck,
      iconClass: "bg-[#541C2C]/8 text-[#541C2C] dark:text-[#E6CB88]",
      accent: false,
    },
    {
      label: "Completed Events",
      value: completedEvents.length,
      format: (amount: number) => String(amount),
      icon: CheckCircle2,
      iconClass: "bg-[#C9A24B]/18 text-[#7A5A1A] dark:text-[#E6CB88]",
      accent: false,
    },
    {
      label: "Total Revenue Received",
      value: totalRevenue,
      format: formatUsd,
      icon: Wallet,
      iconClass: "bg-[#C9A24B]/18 text-[#7A5A1A] dark:text-[#E6CB88]",
      accent: false,
    },
    {
      label: "Awaiting Payment",
      value: awaitingPayment,
      format: formatUsd,
      icon: Clock,
      iconClass: "bg-[#541C2C]/8 text-[#541C2C] dark:text-[#E6CB88]",
      accent: true,
    },
  ]

  return (
    <div className="min-w-0 space-y-7">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
            Catering Partner Overview
          </p>
          <h1 className="mt-1.5 font-serif text-3xl leading-tight font-bold tracking-tight break-words text-foreground sm:text-4xl">
            {businessTitle}
          </h1>
        </div>
        <motion.div
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          className="w-fit shrink-0"
        >
          <Link
            href="/dashboard/manager/services/create"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-11 gap-2 rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white shadow-sm hover:bg-[#421522] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
            )}
          >
            <Plus aria-hidden="true" className="size-4" />
            <span>New Package</span>
          </Link>
        </motion.div>
      </motion.div>

      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200">
          <span>{loadError}</span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <section
        aria-label="Key metrics"
        className="grid grid-cols-1 gap-4 min-[430px]:grid-cols-2 lg:grid-cols-3"
      >
        {kpiCards.map((card, index) => {
          const Icon = card.icon
          return (
            <motion.article
              key={card.label}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : Math.min(index, 5) * 0.06,
                ease: "easeOut",
              }}
              whileHover={reduceMotion ? undefined : { y: -4 }}
              className="group relative flex min-h-[128px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-[#E5D8C8] bg-gradient-to-br from-card via-card to-[#FAF5ED] p-5 shadow-[0_1px_2px_rgba(53,18,30,0.05)] transition-shadow duration-300 hover:shadow-[0_14px_30px_-12px_rgba(84,28,44,0.35)] dark:border-border dark:to-card"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#541C2C] via-[#C9A24B] to-[#541C2C] opacity-80"
              />
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 text-[11px] leading-4 font-semibold tracking-[0.12em] break-words text-muted-foreground uppercase">
                  {card.label}
                </p>
                <span
                  className={cn(
                    "inline-flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 ring-black/5 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 dark:ring-white/10",
                    card.iconClass
                  )}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </span>
              </div>
              <p
                className={cn(
                  "mt-4 font-serif text-[34px] leading-none font-bold tracking-tight break-words tabular-nums",
                  card.accent
                    ? "text-[#541C2C] dark:text-[#D4B05E]"
                    : "text-foreground"
                )}
              >
                {isLoading ? (
                  "—"
                ) : (
                  <AnimatedKpiValue
                    value={card.value}
                    format={card.format}
                    reduceMotion={reduceMotion}
                  />
                )}
              </p>
            </motion.article>
          )
        })}
      </section>

      <ManagerRevenueAndRequests
        monthlyRevenue={monthlyRevenue}
        paidRevenue={totalRevenue}
        pendingRequests={pendingRequests}
      />

      <ManagerBookingsSection
        activeConfirmed={activeConfirmed}
        updatingId={updatingId}
        onAdvanceStage={(booking) => {
          const nextStage = NEXT_STAGE_MAP[booking.status]
          if (nextStage) {
            setConfirmAction({ booking, nextStatus: nextStage })
          }
        }}
      />

      <AlertDialog
        open={confirmAction !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmAction(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.nextStatus === "Completed"
                ? "Mark event as Completed?"
                : `Update stage to ${confirmAction?.nextStatus}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction
                ? confirmAction.nextStatus === "Completed"
                  ? `${confirmAction.booking.packageName} (${confirmAction.booking.bookingCode}) will be marked Completed. The customer can then pay ${formatUsd(confirmAction.booking.totalAmount)} in full.`
                  : `${confirmAction.booking.packageName} (${confirmAction.booking.bookingCode}) from ${confirmAction.booking.customerName} will move to ${confirmAction.nextStatus}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Current Stage</AlertDialogCancel>
            <AlertDialogAction
              disabled={
                confirmAction !== null &&
                updatingId === confirmAction.booking.id
              }
              onClick={() => {
                if (!confirmAction) return
                const action = confirmAction
                setConfirmAction(null)
                void changeStatus(action)
              }}
              className="bg-[#541C2C] text-white hover:bg-[#6A2438]"
            >
              {confirmAction?.nextStatus === "Completed"
                ? "Yes, Mark Completed"
                : `Update to ${confirmAction?.nextStatus}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
