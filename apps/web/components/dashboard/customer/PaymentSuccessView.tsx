"use client"

// Payment Success — Secure Checkout theke fire ashle ekhane ashe.
// Age server session verify kore, tobei success details dekhay.
// Fake success dekhano jabe na: verify fail hole error state.

import * as React from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"
import { CheckCircle2, Loader2, Mail, Package, Receipt, User, XCircle } from "lucide-react"
import { useToast } from "@/components/shared/toast"
import { verifyPayment, type VerifyResult } from "@/lib/services/payments-api"

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function PaymentSuccessView() {
  const toast = useToast()
  const reduceMotion = useReducedMotion()
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id")

  const [result, setResult] = React.useState<VerifyResult | null>(null)
  const [error, setError] = React.useState<string | null>(
    sessionId ? null : "Payment session not found. Please open Payments and try again."
  )
  const verifiedRef = React.useRef(false)

  React.useEffect(() => {
    if (!sessionId || verifiedRef.current) return
    verifiedRef.current = true
    verifyPayment(sessionId)
      .then((data) => {
        setResult(data)
        toast.success("Payment completed. Thank you!")
      })
      .catch((verifyError: unknown) => {
        setError(
          verifyError instanceof Error
            ? verifyError.message
            : "Payment could not be verified yet."
        )
      })
    // toast prottek render-e bodlay, tai dependency-te rakha hoy nai
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId])

  if (!result && !error) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-border bg-card px-6 py-14 text-center">
        <Loader2 aria-hidden="true" className="size-10 animate-spin text-[#541C2C] dark:text-[#E5C77B]" />
        <h2 className="mt-4 font-serif text-2xl font-bold">Verifying your payment…</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Please wait a moment while we confirm your Secure Checkout payment.
        </p>
      </div>
    )
  }

  if (error || !result) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-border bg-card px-6 py-14 text-center">
        <XCircle aria-hidden="true" className="size-12 text-red-600" />
        <h2 className="mt-4 font-serif text-2xl font-bold">Payment not verified</h2>
        <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        <Link
          href="/dashboard/customer/payments"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2438] active:scale-[0.97]"
        >
          Back to Payments
        </Link>
      </div>
    )
  }

  const rows = [
    { icon: User, label: "Customer Name", value: result.customerName || "BANQUORA Customer" },
    { icon: Mail, label: "Email", value: result.customerEmail || "—" },
    { icon: Receipt, label: "Booking ID", value: result.bookingCode || result.bookingId },
    { icon: Package, label: "Package Name", value: result.packageName || "BANQUORA Catering" },
  ]

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
    >
      <div className="bg-[#541C2C] px-6 py-10 text-center text-white">
        <motion.div
          initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.45, delay: 0.1, ease: "easeOut" }}
          className="mx-auto flex size-16 items-center justify-center rounded-full bg-white/15"
        >
          <CheckCircle2 aria-hidden="true" className="size-10 text-[#E5C77B]" />
        </motion.div>
        <p className="mt-4 text-xs font-bold tracking-[0.2em] text-[#E5C77B] uppercase">
          Payment Successful
        </p>
        <h2 className="mt-2 font-serif text-3xl font-bold">Thank you!</h2>
        <p className="mt-2 text-sm text-white/80">
          Your full payment is confirmed. No advance, no partial payment — paid after event completion.
        </p>
      </div>

      <div className="space-y-1 px-6 py-5">
        {rows.map((row, index) => (
          <motion.div
            key={row.label}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 + Math.min(index, 4) * 0.06 }}
            className="flex items-start justify-between gap-4 border-b border-border py-3 last:border-b-0"
          >
            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <row.icon aria-hidden="true" className="size-4 text-[#C8A46A]" />
              {row.label}
            </span>
            <span className="min-w-0 text-right text-sm font-semibold break-words">
              {row.value}
            </span>
          </motion.div>
        ))}

        <div className="flex items-center justify-between gap-4 rounded-2xl bg-[#FAF5ED] px-4 py-4 dark:bg-white/5">
          <span className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
            Total Amount Paid
          </span>
          <span className="font-serif text-2xl font-bold text-[#541C2C] dark:text-[#E5C77B]">
            {formatUsd(result.amount || 0)}
          </span>
        </div>
        <p className="pt-2 text-center text-xs text-muted-foreground">
          A payment confirmation will be sent to {result.customerEmail || "your email"}.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 px-6 pb-7">
        <Link
          href={`/dashboard/customer/bookings/${result.bookingId}`}
          className="inline-flex h-10 items-center rounded-lg bg-[#541C2C] px-5 text-sm font-semibold text-white transition hover:bg-[#6A2438] active:scale-[0.97]"
        >
          View Booking
        </Link>
        <Link
          href="/dashboard/customer/payments"
          className="inline-flex h-10 items-center rounded-lg border border-border px-5 text-sm font-semibold transition hover:bg-muted active:scale-[0.97]"
        >
          Payment History
        </Link>
      </div>
    </motion.div>
  )
}
