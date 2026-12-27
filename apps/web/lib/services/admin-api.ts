// Admin API — shudhu admin role use korte parbe.
// Server endpoint: /api/admin/...

import { apiFetch } from "../api"
import type {
  Booking,
  CateringService,
  Payment,
  UserProfile,
  UserRole,
} from "../api-types"

export interface AdminStats {
  totalUsers: number
  totalManagers: number
  totalCustomers: number
  totalServices: number
  totalBookings: number
  totalRevenue: number
  successfulTransactions: number
  awaitingPaymentCount: number
  bookingStatusDistribution: Record<string, number>
  popularPackages: {
    _id: string
    serviceName: string
    totalBookings: number
  }[]
}

export function getAdminStats() {
  return apiFetch<AdminStats>("/api/admin/stats")
}

export function getAdminUsers(role?: UserRole, search?: string) {
  const params = new URLSearchParams()
  if (role) params.set("role", role)
  if (search) params.set("search", search)
  const queryString = params.toString()
  return apiFetch<UserProfile[]>(
    queryString ? `/api/admin/users?${queryString}` : "/api/admin/users"
  )
}

export function changeUserRole(id: string, role: UserRole) {
  return apiFetch<UserProfile>(`/api/admin/users/${id}/role`, {
    method: "PATCH",
    body: { role },
  })
}

export function changeUserStatus(id: string, isActive: boolean) {
  return apiFetch<UserProfile>(`/api/admin/users/${id}/status`, {
    method: "PATCH",
    body: { isActive },
  })
}

export function getAdminBookings(status?: string, paymentStatus?: string) {
  const params = new URLSearchParams()
  if (status) params.set("status", status)
  if (paymentStatus) params.set("paymentStatus", paymentStatus)
  const queryString = params.toString()
  return apiFetch<Booking[]>(
    queryString ? `/api/admin/bookings?${queryString}` : "/api/admin/bookings"
  )
}

export function getAdminServices(search?: string) {
  const queryString = search
    ? `?search=${encodeURIComponent(search)}`
    : ""
  return apiFetch<CateringService[]>(`/api/admin/services${queryString}`)
}

export function changeServiceVisibility(id: string, isAvailable: boolean) {
  return apiFetch<CateringService>(`/api/admin/services/${id}/visibility`, {
    method: "PATCH",
    body: { isAvailable },
  })
}

export function getAdminTransactions() {
  return apiFetch<Payment[]>("/api/admin/transactions")
}
