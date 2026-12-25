// Payment API — payment-er sob server call ekhane.
// Niyom: booking "Completed" howar age payment neya jabe na.
// UI-te gateway-er naam dekhano jabe na, shudhu "Secure Checkout".
// Kon page-e use hobe:
// - createPaymentCheckout -> customer booking details "Pay Now" button
// - verifyPayment         -> payment seshe success page
// - getMyPayments         -> customer dashboard "Payments"

import { apiFetch } from "../api"
import type { Payment } from "../api-types"

interface CheckoutResult {
  // User ke ei URL-e pathale card payment page khulbe
  checkoutUrl: string
}

export function createPaymentCheckout(bookingId: string) {
  return apiFetch<CheckoutResult>("/api/payments/checkout", {
    method: "POST",
    body: { bookingId },
  })
}

export function verifyPayment(sessionId: string) {
  return apiFetch<Payment>("/api/payments/verify", {
    method: "POST",
    body: { sessionId },
  })
}

export function getMyPayments() {
  return apiFetch<Payment[]>("/api/payments/my")
}
