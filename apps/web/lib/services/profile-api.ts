// Profile API — nijer profile-er server call ekhane.
// Kon page-e use hobe:
// - getProfile    -> customer/manager/admin profile page (data load)
// - updateProfile -> profile form-er "Save" button

import { apiFetch } from "../api"
import type { UserProfile } from "../api-types"

export interface UpdateProfileData {
  name: string
  // Photo upload kore paoa image URL (ImgBB theke ashe)
  image?: string
}

export function getProfile() {
  return apiFetch<UserProfile>("/api/users/profile")
}

export function updateProfile(data: UpdateProfileData) {
  return apiFetch<UserProfile>("/api/users/profile", {
    method: "PATCH",
    body: data,
  })
}
