"use client"

// Manager Confirmed Events — Figma layout, real server data.
// KPI 4ta + stage tab filter + card (avatar, progress bar).
// Stage order: Confirmed -> Preparation -> In Progress -> Completed.
// Completed dile customer Pay korte parbe (pay-after-completion rule).

import * as React from "react"
import Link from "next/link"
import { ArrowRight, CalendarCheck, Inbox } from "lucide-react"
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
import { cn } from "@workspace/ui/lib/utils"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { useToast } from "@/components/shared/toast"
import type { Booking, BookingStatus } from "@/lib/api-types"
import {
  getManagerBookings,
  updateBookingStatus,
} from "@/lib/services/bookings-api"
import { getProfile } from "@/lib/services/profile-api"
import { useQueryFilters } from "@/lib/use-query-filters"

// Card-er progress bar-e ei 4ta stage dekhano hoy.
const STAGES: BookingStatus[] = [
  "Confirmed",
  "Preparation",
  "In Progress",
  "Completed",
]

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
    "bg-[#541C2C] text-white dark:bg-[#7D2940] dark:text-[#FAF5ED]",
  Completed:
    "bg-emerald-100/80 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300",
}

// Tab filter: value URL query-te thake (?stage=preparation).
const TABS = [
  { value: "all", label: "All Events", status: null },
  { value: "confirmed", label: "Upcoming", status: "Confirmed" },
  { value: "preparation", label: "Preparation", status: "Preparation" },
  { value: "in-progress", label: "In Progress", status: "In Progress" },
  { value: "completed", label: "Completed", status: "Completed" },
] as const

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

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const firstPart = parts[0]
  if (!firstPart) return "?"
  if (parts.length === 1) return firstPart.slice(0, 2).toUpperCase()
  const lastPart = parts[parts.length - 1] ?? firstPart
  return `${firstPart.charAt(0)}${lastPart.charAt(0)}`.toUpperCase()
}

// Customer avatar: photo thakle photo, na thakle/load fail hole initials.
function CustomerAvatar({ booking }: { booking: Booking }) {
  const [photoFailed, setPhotoFailed] = React.useState(false)
  const showPhoto = Boolean(booking.customerImage) && !photoFailed

  if (showPhoto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={booking.customerImage}
        alt={booking.customerName}
        onError={() => setPhotoFailed(true)}
        className="size-11 shrink-0 rounded-full object-cover ring-1 ring-[#E5D8C8] dark:ring-border"
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#F3E3E8] font-serif text-sm font-bold text-[#541C2C] ring-1 ring-[#E5D8C8] dark:bg-[#541C2C]/40 dark:text-[#E6CB88] dark:ring-border"
    >
      {getInitials(booking.customerName)}
    </span>
  )
}

// 4 segment progress: hoye jawa stage burgundy/gold, baki halka.
function StageProgress({ status }: { status: BookingStatus }) {
  const currentIndex = STAGES.indexOf(status)
  return (
    <div className="grid grid-cols-4 gap-2" aria-label={`Stage: ${status}`}>
      {STAGES.map((stage, index) => {
        const isDone = index < currentIndex
        const isCurrent = index === currentIndex
        return (
          <div key={stage} className="min-w-0">
            <div
              className={cn(
                "h-1.5 rounded-full",
                isCurrent && "bg-[#541C2C] dark:bg-[#C9A24B]",
                isDone && "bg-[#C9A24B]",
                !isDone && !isCurrent && "bg-[#E8DDD0] dark:bg-muted"
              )}
            />
            <p
              className={cn(
                "mt-1.5 truncate text-[11px]",
                isCurrent
                  ? "font-bold text-[#541C2C] dark:text-[#E6CB88]"
                  : "text-muted-foreground"
              )}
            >
              {stage}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export function ManagerEventsView() {
  const toast = useToast()
  const reduceMotion = useReducedMotion()
  const { values, setValue } = useQueryFilters({ stage: "all" })
  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [businessName, setBusinessName] = React.useState("")
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [updatingId, setUpdatingId] = React.useState<string | null>(null)
  const [confirmAction, setConfirmAction] = React.useState<{
    booking: Booking
    nextStatus: BookingStatus
  } | null>(null)

  const loadData = React.useCallback(async () => {
    try {
      const [bookingData, profileData] = await Promise.allSettled([
        getManagerBookings(),
        getProfile(),
      ])
      if (bookingData.status === "fulfilled") {
        setBookings(bookingData.value)
        setLoadError(null)
      } else {
        setLoadError(
          bookingData.reason instanceof Error
            ? bookingData.reason.message
            : "Could not load events."
        )
      }
      if (profileData.status === "fulfilled") {
        setBusinessName(profileData.value.businessName ?? "")
      }
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  // Accept kora event gula, event date onujayi sajano.
  const events = bookings
    .filter((booking) => STAGES.includes(booking.status))
    .sort(
      (a, b) =>
        new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
    )

  const countByStatus = (status: BookingStatus) =>
    events.filter((booking) => booking.status === status).length

  const activeTab =
    TABS.find((tab) => tab.value === values.stage) ?? TABS[0]
  const visibleEvents = activeTab.status
    ? events.filter((booking) => booking.status === activeTab.status)
    : events

  const kpiCards = [
    { label: "Upcoming (Confirmed)", value: countByStatus("Confirmed") },
    { label: "In Preparation", value: countByStatus("Preparation") },
    { label: "In Progress", value: countByStatus("In Progress") },
    { label: "Completed", value: countByStatus("Completed") },
  ]

  async function handleAdvanceStage(
    booking: Booking,
    nextStage: BookingStatus
  ) {
    if (updatingId === booking._id) return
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

  return (
    <div className="min-w-0 space-y-6">
      {/* Header: business name eyebrow + title + pending requests link */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B6A2B] uppercase dark:text-[#D4B05E]">
            {businessName || "Catering Partner"}
          </p>
          <h1 className="mt-1.5 font-serif text-3xl leading-tight font-bold tracking-tight break-words text-foreground sm:text-4xl">
            Confirmed Events
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 break-words text-muted-foreground">
            Track confirmed catering events through preparation, live
            service, and completion. Payments are settled online by the
            customer after completion.
          </p>
        </div>
        <motion.div
          whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          className="w-fit shrink-0"
        >
          <Link
            href="/dashboard/manager/bookings"
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-[#E5D8C8] bg-card px-4 text-sm font-semibold whitespace-nowrap text-foreground shadow-sm transition-colors hover:bg-muted dark:border-border"
          >
            <Inbox aria-hidden="true" className="size-4" />
            View Pending Requests
          </Link>
        </motion.div>
      </motion.div>

      {isLoading ? (
        <div className="space-y-4" aria-label="Loading events">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {kpiCards.map((card) => (
              <div
                key={card.label}
                className="h-24 animate-pulse rounded-xl bg-muted"
              />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
            <div className="h-64 animate-pulse rounded-2xl bg-muted" />
          </div>
        </div>
      ) : loadError ? (
        <EmptyState
          icon={CalendarCheck}
          title="Could not load events"
          description={loadError}
        />
      ) : (
        <>
          {/* KPI 4ta: phone 2, boro screen-e ek row-te 4 */}
          <section
            aria-label="Event counts"
            className="grid grid-cols-2 gap-4 xl:grid-cols-4"
          >
            {kpiCards.map((card, index) => (
              <motion.article
                key={card.label}
                initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.45,
                  delay: reduceMotion ? 0 : Math.min(index, 5) * 0.06,
                  ease: "easeOut",
                }}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                className="min-w-0 rounded-xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.04)] dark:border-border"
              >
                <p className="text-xs leading-4 font-medium break-words text-muted-foreground">
                  {card.label}
                </p>
                <p className="mt-2 font-serif text-3xl font-bold text-[#541C2C] dark:text-[#E6CB88]">
                  {card.value}
                </p>
              </motion.article>
            ))}
          </section>

          {/* Stage tab filter, count shoho */}
          <div
            role="tablist"
            aria-label="Filter events by stage"
            className="flex flex-wrap gap-2"
          >
            {TABS.map((tab) => {
              const count = tab.status
                ? countByStatus(tab.status)
                : events.length
              const isActive = activeTab.value === tab.value
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setValue("stage", tab.value)}
                  className={cn(
                    "h-9 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                    isActive
                      ? "border-[#541C2C] bg-[#541C2C] text-white dark:border-[#7D2940] dark:bg-[#7D2940]"
                      : "border-[#E5D8C8] bg-card text-foreground hover:bg-muted dark:border-border"
                  )}
                >
                  {tab.label} ({count})
                </button>
              )
            })}
          </div>

          {visibleEvents.length === 0 ? (
            <EmptyState
              icon={CalendarCheck}
              title={
                events.length === 0
                  ? "No confirmed events yet"
                  : `No ${activeTab.label.toLowerCase()} events`
              }
              description={
                events.length === 0
                  ? "Accept a booking request and the event will appear here."
                  : "Events in this stage will appear here."
              }
            />
          ) : (
            <section
              aria-label="Confirmed events"
              className="grid min-w-0 gap-4 lg:grid-cols-2"
            >
              {visibleEvents.map((booking, index) => {
                const nextStage = NEXT_STAGE[booking.status]
                const isPaid = booking.paymentStatus === "Paid"
                return (
                  <motion.article
                    key={booking._id}
                    initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: reduceMotion ? 0 : Math.min(index, 5) * 0.06,
                      ease: "easeOut",
                    }}
                    whileHover={reduceMotion ? undefined : { y: -3 }}
                    className="min-w-0 rounded-2xl border border-[#E5D8C8] bg-card p-5 shadow-[0_1px_2px_rgba(53,18,30,0.04)] dark:border-border"
                  >
                    {/* Customer avatar + name + status badge */}
                    <div className="flex min-w-0 items-start gap-3">
                      <CustomerAvatar booking={booking} />
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-lg leading-snug font-bold break-words text-foreground">
                          {booking.customerName}
                        </p>
                        <p className="text-xs leading-5 break-words text-muted-foreground">
                          {booking.bookingId} · {booking.packageName}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
                            STATUS_BADGE_STYLES[booking.status]
                          )}
                        >
                          {booking.status}
                        </span>
                        {booking.status === "Completed" &&
                          (isPaid ? (
                            <span className="inline-flex rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300">
                              Paid via Card Payment
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-[#C9A24B]/15 px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap text-[#7A5D1A] dark:bg-[#C9A24B]/20 dark:text-[#E5C77B]">
                              Awaiting Customer Payment
                            </span>
                          ))}
                      </div>
                    </div>

                    {/* Event info box */}
                    <div className="mt-4 rounded-xl bg-[#FAF5ED] p-4 dark:bg-muted/40">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            Event Date
                          </p>
                          <p className="mt-0.5 text-sm font-semibold break-words text-foreground">
                            {formatDate(booking.eventDate)}
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            Guests
                          </p>
                          <p className="mt-0.5 text-sm font-semibold break-words text-foreground">
                            {booking.guests} guests
                          </p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            Total
                          </p>
                          <p className="mt-0.5 text-sm font-bold break-words text-[#541C2C] dark:text-[#E6CB88]">
                            {formatUsd(booking.totalPrice)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 min-w-0">
                        <p className="text-[11px] font-medium text-muted-foreground">
                          Location
                        </p>
                        <p className="mt-0.5 text-sm font-medium break-words text-foreground">
                          {booking.venue || "Location not provided yet"}
                        </p>
                      </div>
                    </div>

                    {/* Stage progress */}
                    <div className="mt-4">
                      <StageProgress status={booking.status} />
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFE6D8] pt-4 dark:border-border">
                      <motion.div
                        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                      >
                        <Link
                          href={`/dashboard/manager/bookings/${booking._id}`}
                          className="inline-flex h-9 items-center rounded-lg border border-[#E5D8C8] px-4 text-sm font-semibold whitespace-nowrap text-foreground transition-colors hover:bg-muted dark:border-border"
                        >
                          View Details
                        </Link>
                      </motion.div>
                      {nextStage && (
                        <motion.div
                          whileTap={
                            reduceMotion ? undefined : { scale: 0.97 }
                          }
                        >
                          <button
                            type="button"
                            disabled={updatingId === booking._id}
                            onClick={() =>
                              setConfirmAction({ booking, nextStatus: nextStage })
                            }
                            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#541C2C] px-4 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-[#6A2438] disabled:opacity-50 dark:bg-[#7D2940] dark:hover:bg-[#91314B]"
                          >
                            {updatingId === booking._id
                              ? "Updating…"
                              : `Update Progress`}
                            <ArrowRight
                              aria-hidden="true"
                              className="size-4"
                            />
                            {updatingId !== booking._id && nextStage}
                          </button>
                        </motion.div>
                      )}
                    </div>
                  </motion.article>
                )
              })}
            </section>
          )}
        </>
      )}

      {/* Stage update-er age confirm — vul chap-e stage bodlabe na */}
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
                : `Update progress to ${confirmAction?.nextStatus}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction
                ? confirmAction.nextStatus === "Completed"
                  ? `${confirmAction.booking.packageName} (${confirmAction.booking.bookingId}) will be marked Completed. The customer can then pay ${formatUsd(confirmAction.booking.totalPrice)} in full.`
                  : `${confirmAction.booking.packageName} (${confirmAction.booking.bookingId}) from ${confirmAction.booking.customerName} will move to ${confirmAction.nextStatus}.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Current Stage</AlertDialogCancel>
            <AlertDialogAction
              disabled={
                confirmAction !== null &&
                updatingId === confirmAction.booking._id
              }
              onClick={() => {
                if (!confirmAction) return
                const action = confirmAction
                setConfirmAction(null)
                void handleAdvanceStage(action.booking, action.nextStatus)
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
