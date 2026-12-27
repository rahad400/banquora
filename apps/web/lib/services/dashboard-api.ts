// Dashboard API — customer/manager dashboard number.
// Server endpoint: /api/dashboard/customer, /api/dashboard/manager

import { apiFetch } from "../api"
import type { Booking } from "../api-types"

export interface CustomerDashboard {
  totalBookings: number
  pendingRequests: number
  confirmedBookings: number
  completedEvents: number
  totalAmountPaid: number
  recentBookings: Booking[]
}

export interface ManagerDashboard {
  totalPackages: number
  totalBookings: number
  pendingRequests: number
  completedEvents: number
  completedAwaitingPayment: number
  totalRevenueReceived: number
  successfulTransactions: number
  monthlyRevenue: {
    _id: { year: number; month: number }
    revenue: number
    transactions: number
  }[]
  recentBookings: Booking[]
}

export function getCustomerDashboard() {
  return apiFetch<CustomerDashboard>("/api/dashboard/customer")
}

export function getManagerDashboard() {
  return apiFetch<ManagerDashboard>("/api/dashboard/manager")
}
