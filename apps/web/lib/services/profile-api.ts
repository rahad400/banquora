// Profile API — nijer profile-er server call ekhane.
// Server endpoint: /api/dashboard/profile

import { apiFetch } from "../api"
import type { UserProfile } from "../api-types"

export interface UpdateProfileData {
  fullName?: string
  phone?: string
  address?: string
  // Photo upload kore paoa image URL (ImgBB theke ashe)
  imageUrl?: string
  // Manager-er business info
  businessName?: string
  businessDescription?: string
  businessEmail?: string
  businessCoverUrl?: string
  city?: string
  country?: string
}

export function getProfile() {
  return apiFetch<UserProfile>("/api/dashboard/profile")
}

export function updateProfile(data: UpdateProfileData) {
  return apiFetch<UserProfile>("/api/dashboard/profile", {
    method: "PATCH",
    body: data,
  })
}
