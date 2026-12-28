// BANQUORA API types
// ------------------
// Server (banquora_server) theke je data ashbe, tar shape ekhane lekha.
// Field naam gula server-er asol field naam — vul likhle TypeScript dhore dibe.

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
// Completed kintu pay hoy nai = "Awaiting Payment".
export type PaymentStatus =
  | "Pending"
  | "Awaiting Payment"
  | "Paid"
  | "Failed"
  | "Refunded"

export interface PackageMenuItem {
  name: string
  description?: string
  category?: string
  imageUrl?: string
  // Form-er purono field naam (services-api server field-e map kore)
  shortDescription?: string
  photo?: string
}

export interface CateringService {
  _id: string
  serviceName: string
  category: string
  description: string
  // USD per person. BANQUORA tier: 12 / 20 / 32 / 45
  pricePerPerson: number
  minGuests: number
  maxGuests?: number
  // UI alias: guestCount = minGuests (services-api map kore dey)
  guestCount?: number
  imageUrl?: string
  isAvailable: boolean
  menuItems?: PackageMenuItem[]
  // UI alias field (services-api map kore dey, dashboard component-er jonno)
  name: string
  image: string
  status: "Available" | "Paused"
  menuHighlights: string[]
  includes: string[]
  // Je manager package-ta baniyeche
  managerId?: string
  managerEmail?: string
  managerName?: string
  // Review theke hisab kora rating (server pathay)
  averageRating?: number
  totalReviews?: number
  businessAverageRating?: number
  businessTotalReviews?: number
  managerBusinessName?: string
  managerBusinessEmail?: string
  managerPhone?: string
  eventLat?: number | null
  eventLng?: number | null
  createdAt: string
  updatedAt?: string
}

export interface Booking {
  _id: string
  // Dekhanor jonno booking number, jemon BK-1735000000000
  bookingId: string
  serviceId: string
  serviceName: string
  category?: string
  customerId: string
  customerEmail: string
  // Server customer user theke enrich kore (avatar photo thakle)
  customerImage?: string
  customerSince?: string
  managerId?: string
  managerEmail?: string
  managerName?: string
  managerBusinessName?: string
  managerBusinessEmail?: string
  managerPhone?: string
  eventLat?: number | null
  eventLng?: number | null
  eventDate: string
  eventLocation?: string
  phone?: string
  notes?: string
  totalGuests: number
  pricePerPerson: number
  // totalAmount = pricePerPerson x totalGuests (server hisab kore)
  totalAmount: number
  bookingStatus: BookingStatus
  paymentStatus: PaymentStatus
  // UI alias field (bookings-api map kore dey, dashboard component-er jonno)
  status: BookingStatus
  guests: number
  totalPrice: number
  packageName: string
  customerName: string
  venue?: string
  eventType?: string
  transactionId?: string
  createdAt: string
  updatedAt?: string
}

export interface Payment {
  _id: string
  transactionId: string
  bookingId: string
  bookingCode?: string
  serviceId?: string
  serviceName?: string
  customerId: string
  customerEmail?: string
  managerId?: string
  amount: number
  currency: string
  status: "Pending" | "Paid" | "Failed" | "Refunded"
  createdAt: string
  paidAt?: string
}

export interface Category {
  _id: string
  name: string
  slug: string
  description?: string
  imageUrl?: string
  createdAt: string
}

export interface Review {
  _id: string
  bookingId: string
  serviceId: string
  serviceName?: string
  customerId: string
  customerName?: string
  customerEmail?: string
  rating: number
  comment: string
  createdAt: string
}

export interface UserProfile {
  _id: string
  fullName: string
  email: string
  role: UserRole
  phone?: string
  address?: string
  imageUrl?: string
  businessName?: string
  businessDescription?: string
  businessEmail?: string
  businessCoverUrl?: string
  city?: string
  country?: string
  isActive?: boolean
  averageRating?: number
  totalReviews?: number
  createdAt: string
}

// Login/register-e server token + user pathay
export interface AuthResult {
  token: string
  user: UserProfile
}

// Server sob response ei shape-e pathay:
// { success: true, data: ... } ba { success: false, message: "..." }
export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

// Package search/filter korar somoy je option gula pathano jabe
export interface ServiceQuery {
  search?: string
  category?: string
  minPrice?: number
  maxPrice?: number
}
