// BANQUORA API types
// ------------------
// Server (banquora_server) theke je data ashbe, tar shape ekhane lekha.
// Page/component-e data use korar somoy ei type gula use koro,
// tahole vul field naam likhle TypeScript agei dhore dibe.

export type UserRole = "customer" | "manager" | "admin"

// Booking-er obostha. Order-ta mone rakho:
// Pending -> Confirmed -> Preparation -> In Progress -> Completed
// Cancel shudhu Pending obosthay hobe.
export type BookingStatus =
  | "Pending"
  | "Confirmed"
  | "Preparation"
  | "In Progress"
  | "Completed"
  | "Rejected"
  | "Cancelled"

// Payment shudhu booking Completed howar pore.
// Age theke taka neya jabe na (pay-after-completion rule).
export type PaymentStatus = "Unpaid" | "Paid"

export interface PackageMenuItem {
  name: string
  category: string
  shortDescription: string
  photo?: string
}

export interface CateringPackage {
  _id: string
  name: string
  category: string
  description: string
  // USD per person. BANQUORA tier: 12 / 20 / 32 / 45
  pricePerPerson: number
  minGuests: number
  maxGuests?: number
  image: string
  status?: "Available" | "Paused"
  additionalInfo?: string
  menuItems?: PackageMenuItem[]
  menuHighlights: string[]
  includes: string[]
  // Je manager package-ta baniyeche tar user id
  managerId: string
  createdAt: string
}

export interface Booking {
  _id: string
  // Dekhanor jonno booking number, jemon BK-1001
  bookingId: string
  packageId: string
  packageName: string
  eventType?: string
  customerId: string
  customerName: string
  customerEmail: string
  managerId: string
  eventDate: string
  venue?: string
  guests: number
  pricePerPerson: number
  // totalPrice = pricePerPerson x guests (server hisab kore dibe)
  totalPrice: number
  status: BookingStatus
  paymentStatus: PaymentStatus
  createdAt: string
}

export interface Payment {
  _id: string
  bookingId: string
  customerId: string
  amount: number
  status: PaymentStatus
  // Card payment-er transaction id (gateway-er naam UI-te dekhabo na)
  transactionId: string
  paidAt: string | null
}

export interface UserProfile {
  _id: string
  name: string
  email: string
  image: string | null
  role: UserRole
}

// Server sob response ei shape-e pathabe:
// { success: true, data: ... } ba { success: false, message: "..." }
export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

// Package search/filter korar somoy je option gula pathano jabe
export interface PackageQuery {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
}
