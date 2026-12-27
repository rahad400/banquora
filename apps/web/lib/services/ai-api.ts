// AI Assistant API — BANQUORA catering assistant chat.
// Server endpoint: POST /api/ai/chat
// AI shudhu database-er real package recommend kore.

import { apiFetch } from "../api"

export interface AiChatData {
  message: string
  eventType?: string
  guests?: number
  budget?: number
  preferences?: string
}

export interface AiRecommendedPackage {
  _id: string
  serviceName: string
  category: string
  pricePerPerson: number
  minGuests: number
  maxGuests?: number
  imageUrl: string
  totalForGuests: number | null
}

export interface AiChatResult {
  reply: string
  recommendedPackages: AiRecommendedPackage[]
  source: "gemini" | "database"
}

export function sendAiMessage(data: AiChatData) {
  return apiFetch<AiChatResult>("/api/ai/chat", {
    method: "POST",
    body: data,
  })
}
