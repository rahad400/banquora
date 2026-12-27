// Category API — event category list + admin management.
// Server endpoint: /api/categories

import { apiFetch } from "../api"
import type { Category } from "../api-types"

export function getCategories() {
  return apiFetch<Category[]>("/api/categories")
}

export function createCategory(data: {
  name: string
  description?: string
  imageUrl?: string
}) {
  return apiFetch<Category>("/api/categories", {
    method: "POST",
    body: data,
  })
}

export function updateCategory(
  id: string,
  data: { name?: string; description?: string; imageUrl?: string }
) {
  return apiFetch<Category>(`/api/categories/${id}`, {
    method: "PATCH",
    body: data,
  })
}

export function deleteCategory(id: string) {
  return apiFetch<{ message: string }>(`/api/categories/${id}`, {
    method: "DELETE",
  })
}
