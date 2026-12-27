"use client"

// Customer Payments — Figma layout, real server data.
// Manager booking Completed korlei Ready banner-e Pay Full Amount asbe.
// Paid hole Pay button disable, label "Paid" — ekbar-i pay kora jabe.

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CreditCard,
  Download,
  Star,
  FileCheck2,
  Lock,
  ShieldCheck,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"
import { EmptyState } from "@/components/dashboard/EmptyState"
import { useToast } from "@/components/shared/toast"
import type { Booking, Payment, Review } from "@/lib/api-types"
import { getMyBookings } from "@/lib/services/bookings-api"
import {
  createPaymentCheckout,
  getMyPayments,
} from "@/lib/services/payments-api"
import { createReview, getMyReviews } from "@/lib/services/reviews-api"
import { useQueryFilters } from "@/lib/use-query-filters"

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

// History table-er ekta row — payment record ba booking theke banano.
interface HistoryRow {
  key: string
  date: string
  packageName: string
  bookingCode: string
  bookingDbId: string
  caterer: string
  transactionId: string
  method: string
  amount: number
  status: "Paid" | "Pending" | "Failed" | "Refunded"
  customerName: string
  customerEmail: string
  guests: number
  eventDate: string
}

// Paid receipt PDF — kono library chara simple PDF banai, browser download kore.
function escapePdfText(text: string): string {
  return text
    .replace(/[^\x20-\x7E]/g, "-")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
}

function downloadReceiptPdf(row: HistoryRow) {
  const lines = [
    "BANQUORA",
    "Payment Receipt",
    "",
    `Customer Name: ${row.customerName}`,
    `Email: ${row.customerEmail}`,
    `Booking ID: ${row.bookingCode}`,
    `Package Name: ${row.packageName}`,
    `Caterer: ${row.caterer}`,
    `Event Date: ${formatDate(row.eventDate)}`,
    `Guests: ${row.guests}`,
    `Transaction ID: ${row.transactionId}`,
    `Payment Method: ${row.method}`,
    `Payment Status: Paid`,
    `Paid Date: ${formatDate(row.date)}`,
    "",
    `Total Amount Paid: ${formatUsd(row.amount)}`,
    "",
    "Thank you for choosing BANQUORA.",
    "Where Every Event Becomes a Banquet",
  ]
  const textCommands = lines
    .map((line, index) => {
      const size = index === 0 ? 22 : index === 1 ? 16 : 12
      return `/F1 ${size} Tf (${escapePdfText(line)}) Tj 0 -${index === 0 ? 30 : 22} Td`
    })
    .join("\n")
  const stream = `BT 56 780 Td\n${textCommands}\nET`
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>",
  ]
  let pdf = "%PDF-1.4\n"
  const offsets: number[] = []
  objects.forEach((object, index) => {
    offsets.push(pdf.length)
    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`
  })
  const xrefStart = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  for (const offset of offsets) {
    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
  const url = URL.createObjectURL(
    new Blob([pdf], { type: "application/pdf" })
  )
  const link = document.createElement("a")
  link.href = url
  link.download = `BANQUORA-receipt-${row.bookingCode}.pdf`
  link.click()
  URL.revokeObjectURL(url)
}

function statusBadgeClass(status: HistoryRow["status"]): string {
  if (status === "Paid") return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
  if (status === "Failed") return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
  if (status === "Refunded") return "bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
  return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
}

export function CustomerPaymentsView() {
  const toast = useToast()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")
  const reduceMotion = useReducedMotion()

  const [bookings, setBookings] = React.useState<Booking[]>([])
  const [payments, setPayments] = React.useState<Payment[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [payingId, setPayingId] = React.useState<string | null>(null)
  const [reviews, setReviews] = React.useState<Review[]>([])
  const [reviewRow, setReviewRow] = React.useState<HistoryRow | null>(null)
  const [reviewRating, setReviewRating] = React.useState(5)
  const [reviewComment, setReviewComment] = React.useState("")
  const [isSubmittingReview, setIsSubmittingReview] = React.useState(false)
  // Paid / Unpaid toggle URL query-te thake: ?payment=paid
  const { values: filters, setValue: setFilter } = useQueryFilters({
    payment: "unpaid",
  })
  const activePayment = filters.payment === "paid" ? "paid" : "unpaid"

  const loadData = React.useCallback(async () => {
    try {
      const [bookingData, paymentData, reviewData] = await Promise.all([
        getMyBookings(),
        getMyPayments().catch(() => [] as Payment[]),
        getMyReviews().catch(() => [] as Review[]),
      ])
      setBookings(bookingData)
      setPayments(paymentData)
      setReviews(reviewData)
      setLoadError(null)
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load payments."
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  React.useEffect(() => {
    void loadData()
  }, [loadData])

  // Purono link-e session_id niye ashle success page-e pathao,
  // sekhanei verify + receipt details dekhabe.
  React.useEffect(() => {
    if (!sessionId) return
    window.location.replace(
      `/dashboard/customer/payments/success?session_id=${encodeURIComponent(sessionId)}`
    )
  }, [sessionId])

  // Manager Completed korle page khola thakleo Pay button asbe:
  // window-te fire ashle / 30 second por por fresh data ano.
  React.useEffect(() => {
    const refresh = () => void loadData()
    window.addEventListener("focus", refresh)
    const timer = window.setInterval(refresh, 30000)
    return () => {
      window.removeEventListener("focus", refresh)
      window.clearInterval(timer)
    }
  }, [loadData])

  async function handlePay(booking: Booking) {
    // Ekbar-i pay: Paid hole ba checkout khulte thakle abar click hobe na.
    if (booking.paymentStatus === "Paid" || payingId) return
    setPayingId(booking._id)
    try {
      const result = await createPaymentCheckout(booking._id)
      window.location.href = result.checkoutUrl
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start checkout."
      )
      setPayingId(null)
    }
  }

  // Review shudhu Paid booking-e, ek booking-e ekbar-i (server-o check kore).
  async function handleReviewSubmit() {
    if (!reviewRow || isSubmittingReview) return
    if (!reviewComment.trim()) {
      toast.error("Please write a short review comment.")
      return
    }
    setIsSubmittingReview(true)
    try {
      const savedReview = await createReview({
        bookingId: reviewRow.bookingDbId,
        rating: reviewRating,
        comment: reviewComment.trim(),
      })
      setReviews((prev) => [savedReview, ...prev])
      setReviewRow(null)
      setReviewComment("")
      setReviewRating(5)
      toast.success("Thank you! Your review was submitted.")
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not submit review."
      )
    } finally {
      setIsSubmittingReview(false)
    }
  }

  if (isLoading) {
    return <div className="h-64 animate-pulse rounded-2xl bg-muted" />
  }

  if (loadError) {
    return (
      <EmptyState
        icon={CreditCard}
        title="Could not load payments"
        description={loadError}
      />
    )
  }

  // Pay shudhu Completed + Paid na hole.
  const payableBookings = bookings.filter(
    (booking) =>
      booking.status === "Completed" && booking.paymentStatus !== "Paid"
  )
  const paidPayments = payments.filter((payment) => payment.status === "Paid")
  const paidBookings = bookings.filter(
    (booking) => booking.status === "Completed" && booking.paymentStatus === "Paid"
  )

  // KPI — sob real data theke hisab.
  const totalPaid =
    paidPayments.length > 0
      ? paidPayments.reduce((sum, payment) => sum + payment.amount, 0)
      : paidBookings.reduce((sum, booking) => sum + booking.totalPrice, 0)
  const awaitingAmount = payableBookings.reduce(
    (sum, booking) => sum + booking.totalPrice,
    0
  )
  const completedTransactions =
    paidPayments.length > 0 ? paidPayments.length : paidBookings.length

  // History row: age payment record, tarpor record chara booking.
  const bookingById = new Map(bookings.map((booking) => [booking._id, booking]))
  const historyRows: HistoryRow[] = payments.map((payment) => {
    const booking = bookingById.get(payment.bookingId)
    return {
      key: payment._id,
      date: payment.paidAt || payment.createdAt,
      packageName: payment.serviceName || booking?.packageName || "BANQUORA Catering",
      bookingCode: payment.bookingCode || booking?.bookingId || payment.bookingId,
      bookingDbId: payment.bookingId,
      caterer:
        booking?.managerBusinessName ||
        booking?.managerName ||
        "BANQUORA Catering Partner",
      transactionId: payment.transactionId || "Awaiting Checkout",
      method: "Card Payment",
      amount: payment.amount,
      status: payment.status,
      customerName: booking?.customerName || payment.customerEmail || "Customer",
      customerEmail: booking?.customerEmail || payment.customerEmail || "",
      guests: booking?.guests ?? 0,
      eventDate: booking?.eventDate || payment.createdAt,
    }
  })
  for (const booking of [...payableBookings, ...paidBookings]) {
    const hasRecord = payments.some((payment) => payment.bookingId === booking._id)
    if (hasRecord) continue
    historyRows.push({
      key: booking._id,
      date: booking.eventDate,
      packageName: booking.packageName,
      bookingCode: booking.bookingId,
      bookingDbId: booking._id,
      caterer:
        booking.managerBusinessName ||
        booking.managerName ||
        "BANQUORA Catering Partner",
      transactionId:
        booking.paymentStatus === "Paid" ? "Paid" : "Awaiting Checkout",
      method: "Card Payment",
      amount: booking.totalPrice,
      status: booking.paymentStatus === "Paid" ? "Paid" : "Pending",
      customerName: booking.customerName,
      customerEmail: booking.customerEmail,
      guests: booking.guests,
      eventDate: booking.eventDate,
    })
  }
  historyRows.sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  const paidRows = historyRows.filter((row) => row.status === "Paid")
  const unpaidRows = historyRows.filter((row) => row.status !== "Paid")
  const visibleRows = activePayment === "paid" ? paidRows : unpaidRows
  const reviewedBookingIds = new Set(reviews.map((review) => review.bookingId))

  const kpis = [
    {
      label: "TOTAL PAID",
      value: formatUsd(totalPaid),
      note: "Across settled events",
      icon: Wallet,
    },
    {
      label: "AWAITING PAYMENT",
      value: formatUsd(awaitingAmount),
      note:
        payableBookings.length === 1
          ? "1 completed event ready"
          : `${payableBookings.length} completed events ready`,
      icon: CreditCard,
    },
    {
      label: "COMPLETED TRANSACTIONS",
      value: String(completedTransactions),
      note: "Verified payment records",
      icon: FileCheck2,
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header + policy note (Figma layout) */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#C8A46A]">
            BILLING &amp; TRANSACTIONS
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold sm:text-4xl">
            Payments
          </h1>
        </div>
        <div className="flex max-w-md items-start gap-2.5 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
          <ShieldCheck
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-[#C8A46A]"
          />
          <p>
            No advance or partial payment required — full payment in USD is
            settled only after event completion.
          </p>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi, index) => (
          <motion.div
            key={kpi.label}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: Math.min(index, 5) * 0.06 }}
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-bold tracking-wider text-muted-foreground">
                {kpi.label}
              </p>
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#F3EBDD] text-[#541C2C] dark:bg-[#35121E] dark:text-[#E5C77B]">
                <kpi.icon aria-hidden="true" className="size-4" />
              </span>
            </div>
            <p className="mt-2 font-serif text-3xl font-bold">{kpi.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{kpi.note}</p>
          </motion.div>
        ))}
      </div>

      {/* Ready for Payment banner — Completed + Unpaid booking */}
      {activePayment === "unpaid" &&
        payableBookings.map((booking) => (
        <motion.section
          key={booking._id}
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#35121E] px-5 py-5 text-[#FAF5ED]"
        >
          <span className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-[#541C2C] text-[#E5C77B]">
            <UtensilsCrossed aria-hidden="true" className="size-7" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-[#C8A46A] px-2.5 py-0.5 font-bold text-[#35121E]">
                Ready for Payment
              </span>
              <span className="break-words text-[#FAF5ED]/80">
                Booking #{booking.bookingId} · Completed{" "}
                {formatDate(booking.eventDate)}
              </span>
            </p>
            <h2 className="mt-1.5 font-serif text-xl font-bold break-words">
              {booking.packageName}
            </h2>
            <p className="mt-0.5 text-sm break-words text-[#FAF5ED]/75">
              {booking.managerBusinessName ||
                booking.managerName ||
                "BANQUORA Catering Partner"}{" "}
              · {booking.guests} guests
              {booking.venue ? ` · ${booking.venue}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] font-bold tracking-wider text-[#FAF5ED]/70">
                FULL AMOUNT DUE
              </p>
              <p className="font-serif text-2xl font-bold text-[#E5C77B]">
                {formatUsd(booking.totalPrice)}
              </p>
            </div>
            <motion.button
              type="button"
              disabled={payingId === booking._id}
              onClick={() => void handlePay(booking)}
              whileTap={reduceMotion ? undefined : { scale: 0.97 }}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#C8A46A] px-5 text-sm font-bold text-[#35121E] transition-colors hover:bg-[#E5C77B] disabled:opacity-50"
            >
              <Lock aria-hidden="true" className="size-4" />
              {payingId === booking._id
                ? "Opening Secure Checkout…"
                : "Pay Full Amount"}
            </motion.button>
          </div>
        </motion.section>
        ))}

      {/* Payment History table — naam full wrap, truncate na */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-bold">Payment History</h2>
          <div className="flex items-center gap-3">
            {/* Paid / Unpaid toggle */}
            <div className="flex rounded-full border border-border bg-card p-1">
              <button
                type="button"
                onClick={() => setFilter("payment", "unpaid")}
                className={`h-8 rounded-full px-4 text-xs font-bold whitespace-nowrap transition-colors ${
                  activePayment === "unpaid"
                    ? "bg-[#541C2C] text-[#FAF5ED]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Unpaid ({unpaidRows.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("payment", "paid")}
                className={`h-8 rounded-full px-4 text-xs font-bold whitespace-nowrap transition-colors ${
                  activePayment === "paid"
                    ? "bg-emerald-600 text-white"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Paid ({paidRows.length})
              </button>
            </div>
            <p className="text-xs whitespace-nowrap text-muted-foreground">
              {visibleRows.length}{" "}
              {visibleRows.length === 1 ? "transaction" : "transactions"}
            </p>
          </div>
        </div>

        {visibleRows.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              icon={CreditCard}
              title={
                activePayment === "paid"
                  ? "No paid payments yet"
                  : "No unpaid payments"
              }
              description={
                activePayment === "paid"
                  ? "After you pay for a completed event, its receipt PDF and review option will appear here."
                  : "Completed events waiting for payment will appear here."
              }
            />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl border border-border bg-card">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead>
                <tr className="border-b border-border text-[11px] tracking-wider text-muted-foreground uppercase">
                  <th className="px-4 py-3 font-bold whitespace-nowrap">Date</th>
                  <th className="px-4 py-3 font-bold">Booking &amp; Package</th>
                  <th className="px-4 py-3 font-bold">Caterer</th>
                  <th className="px-4 py-3 font-bold">Transaction ID</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">Method</th>
                  <th className="px-4 py-3 text-right font-bold whitespace-nowrap">
                    Amount
                  </th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">Status</th>
                  <th className="px-4 py-3 font-bold whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visibleRows.map((row) => (
                  <tr key={row.key} className="align-top">
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {formatDate(row.date)}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        href={`/dashboard/customer/bookings/${row.bookingDbId}`}
                        className="font-semibold break-words hover:underline"
                      >
                        {row.packageName}
                      </Link>
                      <p className="mt-0.5 text-xs break-all text-muted-foreground">
                        #{row.bookingCode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 break-words">{row.caterer}</td>
                    <td className="px-4 py-3.5 break-all">{row.transactionId}</td>
                    <td className="px-4 py-3.5 whitespace-nowrap">{row.method}</td>
                    <td className="px-4 py-3.5 text-right font-bold whitespace-nowrap">
                      {formatUsd(row.amount)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {row.status === "Paid" ? (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          className="inline-flex h-7 cursor-not-allowed items-center rounded-full bg-emerald-600 px-3 text-xs font-bold text-white opacity-70"
                        >
                          Paid
                        </button>
                      ) : (
                        <span
                          className={`inline-flex h-7 items-center rounded-full px-3 text-xs font-bold ${statusBadgeClass(row.status)}`}
                        >
                          {row.status}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {row.status === "Paid" ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              downloadReceiptPdf(row)
                              toast.success("Receipt PDF downloaded.")
                            }}
                            className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-2.5 text-xs font-bold whitespace-nowrap transition-colors hover:bg-muted"
                          >
                            <Download aria-hidden="true" className="size-3.5" />
                            PDF
                          </button>
                          {reviewedBookingIds.has(row.bookingDbId) ? (
                            <button
                              type="button"
                              disabled
                              aria-disabled="true"
                              className="inline-flex h-7 cursor-not-allowed items-center gap-1 rounded-full bg-muted px-2.5 text-xs font-bold whitespace-nowrap text-muted-foreground opacity-70"
                            >
                              <Star aria-hidden="true" className="size-3.5" />
                              Reviewed
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setReviewRow(row)
                                setReviewRating(5)
                                setReviewComment("")
                              }}
                              className="inline-flex h-7 items-center gap-1 rounded-full bg-[#541C2C] px-2.5 text-xs font-bold whitespace-nowrap text-[#FAF5ED] transition-colors hover:bg-[#35121E]"
                            >
                              <Star aria-hidden="true" className="size-3.5" />
                              Write a Review
                            </button>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Paid booking review dialog — center modal */}
      {reviewRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-5 shadow-xl">
            <h2 className="font-serif text-lg font-bold">Write a Review</h2>
            <p className="mt-1 text-sm break-words text-muted-foreground">
              {reviewRow.packageName} · #{reviewRow.bookingCode}
            </p>
            <div className="mt-4 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`${star} star rating`}
                  onClick={() => setReviewRating(star)}
                  className="p-0.5"
                >
                  <Star
                    aria-hidden="true"
                    className={`size-7 ${
                      star <= reviewRating
                        ? "fill-[#C8A46A] text-[#C8A46A]"
                        : "text-muted-foreground"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold">{reviewRating}/5</span>
            </div>
            <textarea
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              rows={4}
              placeholder="How was the food and service?"
              className="mt-3 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-[#C8A46A]"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => setReviewRow(null)}
                className="h-9 rounded-lg border border-border px-4 text-sm font-bold disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmittingReview}
                onClick={() => void handleReviewSubmit()}
                className="h-9 rounded-lg bg-[#541C2C] px-4 text-sm font-bold text-[#FAF5ED] disabled:opacity-50"
              >
                {isSubmittingReview ? "Submitting…" : "Submit Review"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
