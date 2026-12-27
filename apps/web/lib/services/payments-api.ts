// Payment API — payment-er sob server call ekhane.
// Niyom: booking "Completed" howar age payment neya jabe na.
// UI-te gateway-er naam dekhano jabe na, shudhu "Secure Checkout".

import { apiFetch } from "../api"
import type { Payment } from "../api-types"

interface CheckoutResult {
  // User ke ei URL-e pathale card payment page khulbe
  checkoutUrl: string
  transactionId: string
  amount: number
}

export interface VerifyResult {
  message: string
  bookingId: string
  // Success page-e dekhanor details (server verify kore pathay)
  bookingCode?: string
  packageName?: string
  customerName?: string
  customerEmail?: string
  paymentStatus: "Paid"
  amount?: number
  transactionId?: string
}

export function createPaymentCheckout(bookingId: string) {
  return apiFetch<CheckoutResult>("/api/payments/create-checkout-session", {
    method: "POST",
    body: { bookingId },
  })
}

export function verifyPayment(sessionId: string) {
  // Payment seshe success page theke session_id diye verify koro.
  // Server gateway-ke jiggesh kore tobei Paid bosabe.
  return apiFetch<VerifyResult>("/api/payments/verify", {
    method: "POST",
    body: { sessionId },
  })
}

export function getMyPayments() {
  return apiFetch<Payment[]>("/api/payments/my")
}

export function getManagerPayments() {
  return apiFetch<{ payments: Payment[]; totalReceived: number }>(
    "/api/payments/manager"
  )
}
