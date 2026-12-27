// Service API — catering service-er sob server call ekhane.
// Server endpoint: /api/services
// Kon page-e use hobe:
// - getServices      -> /services page + customer explore page
// - getServiceById   -> /services/[id] details page
// - createService    -> manager dashboard "Create Service" form
// - updateService    -> manager dashboard "Edit Service" form
// - deleteService    -> admin service list (delete button)

import { apiFetch } from "../api"
import type {
  CateringService,
  PackageMenuItem,
  ServiceQuery,
} from "../api-types"

// Form theke asha service data (id/date server banabe)
export interface ServiceFormData {
  serviceName: string
  category: string
  description: string
  pricePerPerson: number
  minGuests: number
  maxGuests?: number
  imageUrl?: string
  isAvailable?: boolean
  menuItems: PackageMenuItem[]
}

// Server field theke dashboard UI-r alias field banano hoy.
function mapService(service: CateringService): CateringService {
  return {
    ...service,
    name: service.serviceName,
    guestCount: service.minGuests,
    image: service.imageUrl ?? "",
    status: service.isAvailable ? "Available" : "Paused",
    menuHighlights: (service.menuItems ?? []).map((item) => item.name),
    includes: [],
  }
}

export async function getServices(query: ServiceQuery = {}) {
  // Search/filter thakle URL-e query boshe, jemon:
  // /api/services?search=wedding&category=Wedding&minPrice=10&maxPrice=50
  const params = new URLSearchParams()
  if (query.search) params.set("search", query.search)
  if (query.category) params.set("category", query.category)
  if (query.minPrice) params.set("minPrice", String(query.minPrice))
  if (query.maxPrice) params.set("maxPrice", String(query.maxPrice))

  const queryString = params.toString()
  const services = await apiFetch<CateringService[]>(
    queryString ? `/api/services?${queryString}` : "/api/services"
  )
  return services.map(mapService)
}

export async function getServiceById(id: string) {
  const service = await apiFetch<CateringService>(`/api/services/${id}`)
  return mapService(service)
}

// Shudhu manager/admin create/update korte parbe, delete shudhu admin
// (server role check korbe, token header-e auto jabe)
export async function createService(data: ServiceFormData) {
  const service = await apiFetch<CateringService>("/api/services", {
    method: "POST",
    body: {
      ...data,
      menuItems: data.menuItems.map((item) => ({
        name: item.name,
        description: item.description ?? item.shortDescription,
        category: item.category,
        imageUrl: item.imageUrl ?? item.photo,
      })),
    },
  })
  return mapService(service)
}

export async function updateService(
  id: string,
  data: Partial<ServiceFormData>
) {
  const service = await apiFetch<CateringService>(`/api/services/${id}`, {
    method: "PATCH",
    body: {
      ...data,
      // Dish photo server-e imageUrl name-e save hobe.
      menuItems: data.menuItems?.map((item) => ({
        name: item.name,
        description: item.description ?? item.shortDescription,
        category: item.category,
        imageUrl: item.imageUrl ?? item.photo,
      })),
    },
  })
  return mapService(service)
}

export function deleteService(id: string) {
  return apiFetch<null>(`/api/services/${id}`, { method: "DELETE" })
}
