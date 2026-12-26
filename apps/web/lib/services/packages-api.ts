// Package API — catering package-er sob server call ekhane.
// Kon page-e use hobe:
// - getPackages      -> /packages page + customer explore page
// - getPackageById   -> /packages/[id] details page
// - createPackage    -> manager dashboard "Create Package" form
// - updatePackage    -> manager dashboard "Edit Package" form
// - deletePackage    -> manager dashboard package list (delete button)

import { apiFetch } from "../api"
import type {
  CateringPackage,
  PackageMenuItem,
  PackageQuery,
} from "../api-types"

// Form theke asha package data (id/date server banabe)
export interface PackageFormData {
  name: string
  category: string
  description: string
  pricePerPerson: number
  minGuests: number
  maxGuests?: number
  image: string
  additionalInfo?: string
  menuItems: PackageMenuItem[]
  menuHighlights: string[]
  includes: string[]
}

export function getPackages(query: PackageQuery = {}) {
  // Search/filter thakle URL-e query boshe, jemon:
  // /api/packages?search=wedding&category=Wedding&minPrice=10&maxPrice=50
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.category) params.set("category", query.category)
  if (query.minPrice) params.set("minPrice", String(query.minPrice))
  if (query.maxPrice) params.set("maxPrice", String(query.maxPrice))

  const queryString = params.toString()
  return apiFetch<CateringPackage[]>(
    queryString ? `/api/packages?${queryString}` : "/api/packages"
  )
}

export function getPackageById(id: string) {
  return apiFetch<CateringPackage>(`/api/packages/${id}`)
}

// Shudhu manager role create/update/delete korte parbe (server check korbe)
export function createPackage(data: PackageFormData) {
  return apiFetch<CateringPackage>("/api/packages", {
    method: "POST",
    body: data,
  })
}

export function updatePackage(id: string, data: PackageFormData) {
  return apiFetch<CateringPackage>(`/api/packages/${id}`, {
    method: "PATCH",
    body: data,
  })
}

export function deletePackage(id: string) {
  return apiFetch<null>(`/api/packages/${id}`, { method: "DELETE" })
}
