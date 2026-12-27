// Review API — package review list + completed booking review.
// Server endpoint: /api/reviews

import { apiFetch } from "../api"
import type { Review } from "../api-types"

export interface ReviewListResult {
  reviews: Review[]
  totalReviews: number
  averageRating: number
}

export function getPackageReviews(serviceId: string) {
  return apiFetch<ReviewListResult>(
    `/api/reviews?serviceId=${encodeURIComponent(serviceId)}`
  )
}

export function getMyReviews() {
  return apiFetch<Review[]>("/api/reviews/my")
}

export function createReview(data: {
  bookingId: string
  rating: number
  comment: string
}) {
  // Shudhu Completed booking-e review hobe (server check korbe)
  return apiFetch<Review>("/api/reviews", { method: "POST", body: data })
}

export function updateReview(
  id: string,
  data: { rating?: number; comment?: string }
) {
  return apiFetch<Review>(`/api/reviews/${id}`, {
    method: "PATCH",
    body: data,
  })
}

export function deleteReview(id: string) {
  return apiFetch<{ message: string }>(`/api/reviews/${id}`, {
    method: "DELETE",
  })
}
