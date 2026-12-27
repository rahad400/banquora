// Booking API — booking-er sob server call ekhane.
// Server endpoint: /api/bookings
// GET /api/bookings role onujayi data dey:
// customer nijer, manager nijer service-er, admin sob.

import { apiFetch } from "../api"
import type { Booking, BookingStatus } from "../api-types"

export interface CreateBookingData {
  serviceId: string
  eventDate: string
  totalGuests: number
  eventLocation?: string
  phone?: string
  notes?: string
}

// Server status jekono case/space-e ashle canonical naam-e sajano hoy,
// jate "preparation" / "InProgress" holeo Update Stage button dekha jay.
function normalizeStatus(value: string | undefined): BookingStatus {
  const key = (value ?? "").toLowerCase().replace(/[\s_-]+/g, "")
  const map: Record<string, BookingStatus> = {
    pending: "Pending",
    confirmed: "Confirmed",
    preparation: "Preparation",
    inprogress: "In Progress",
    completed: "Completed",
    rejected: "Rejected",
    cancelled: "Cancelled",
    canceled: "Cancelled",
  }
  return map[key] ?? "Pending"
}

// Server field theke dashboard UI-r alias field banano hoy,
// jate component gula shohoj naam-e data porte pare.
function mapBooking(booking: Booking): Booking {
  const status = normalizeStatus(booking.bookingStatus ?? booking.status)
  return {
    ...booking,
    status,
    bookingStatus: status,
    guests: booking.totalGuests,
    totalPrice: booking.totalAmount,
    packageName: booking.serviceName,
    customerName: booking.customerName || booking.customerEmail,
    venue: booking.eventLocation,
    eventType: booking.category,
  }
}

export async function createBooking(data: CreateBookingData) {
  // Notun booking "Pending" status-e shuru hobe.
  // Total server hisab korbe: pricePerPerson x totalGuests.
  const booking = await apiFetch<Booking>("/api/bookings", {
    method: "POST",
    body: data,
  })
  return mapBooking(booking)
}

// Login kora user-er role onujayi booking list
export async function getBookings(status?: BookingStatus) {
  const queryString = status ? `?status=${encodeURIComponent(status)}` : ""
  const bookings = await apiFetch<Booking[]>(`/api/bookings${queryString}`)
  return bookings.map(mapBooking)
}

// Customer dashboard-er jonno (server role diyei nijer booking dey)
export function getMyBookings() {
  return getBookings()
}

// Manager dashboard-er jonno (server role diyei nijer service-er booking dey)
export function getManagerBookings() {
  return getBookings()
}

export async function getBookingById(id: string) {
  const booking = await apiFetch<Booking>(`/api/bookings/${id}`)
  return mapBooking(booking)
}

export async function updateBookingStatus(id: string, status: BookingStatus) {
  // Manager status bodlabe: Pending -> Confirmed -> Preparation
  // -> In Progress -> Completed. Ulta-palta order server atkabe.
  const booking = await apiFetch<Booking>(`/api/bookings/${id}/status`, {
    method: "PATCH",
    body: { bookingStatus: status },
  })
  return mapBooking(booking)
}

export async function cancelBooking(id: string) {
  // Shudhu Pending obosthay cancel hobe (server check korbe)
  const booking = await apiFetch<Booking>(`/api/bookings/${id}/cancel`, {
    method: "PATCH",
  })
  return mapBooking(booking)
}

export interface EditBookingData {
  eventDate: string
  totalGuests: number
  eventLocation?: string
  notes?: string
  eventLat?: number | null
  eventLng?: number | null
}

// Pending booking free edit. Approved hole server 400 dibe.
// Total server abar hisab korbe: pricePerPerson x totalGuests.
export async function editBooking(id: string, data: EditBookingData) {
  const booking = await apiFetch<Booking>(`/api/bookings/${id}/edit`, {
    method: "PATCH",
    body: data,
  })
  return mapBooking(booking)
}
