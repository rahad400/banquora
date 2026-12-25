// Booking API — booking-er sob server call ekhane.
// Kon page-e use hobe:
// - createBooking       -> package details page-er "Book" form (customer)
// - getMyBookings       -> customer dashboard "My Bookings"
// - getManagerBookings  -> manager dashboard "Booking Requests"
// - updateBookingStatus -> manager accept / preparation / complete button
// - cancelBooking       -> customer "Cancel" button (shudhu Pending hole)

import { apiFetch } from "../api"
import type { Booking, BookingStatus } from "../api-types"

export interface CreateBookingData {
  packageId: string
  eventDate: string
  guests: number
}

export function createBooking(data: CreateBookingData) {
  // Notun booking sob somoy "Pending" status-e shuru hobe (server bosabe).
  return apiFetch<Booking>("/api/bookings", { method: "POST", body: data })
}

export function getMyBookings() {
  return apiFetch<Booking[]>("/api/bookings/my")
}

export function getManagerBookings() {
  return apiFetch<Booking[]>("/api/bookings/manager")
}

export function updateBookingStatus(id: string, status: BookingStatus) {
  // Manager status bodlabe: Pending -> Confirmed -> Preparation
  // -> In Progress -> Completed. Ulta-palta order server atkabe.
  return apiFetch<Booking>(`/api/bookings/${id}/status`, {
    method: "PATCH",
    body: { status },
  })
}

export function cancelBooking(id: string) {
  return apiFetch<Booking>(`/api/bookings/${id}/cancel`, {
    method: "PATCH",
  })
}
