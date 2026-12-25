// BANQUORA server API connection
// -------------------------------
// Frontend (apps/web) theke Express server (banquora_server)-e
// request pathanor ekmatro jayga ei file.
// Page/component theke direct fetch() na kore lib/services/ er
// function gula use koro — tahole URL bodlale ek jaygay bodlate hobe.

import type { ApiResponse } from "./api-types"

// Server-er address.
// Local-e: http://localhost:5000
// Live-e: .env-e NEXT_PUBLIC_API_URL diye server-er live URL bosabe.
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000"

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  // POST/PATCH-e je data pathabe (object dile JSON hoye jabe)
  body?: unknown
}

// Sob API call ei helper diye jabe.
// Example: const packages = await apiFetch<CateringPackage[]>("/api/packages")
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body } = options

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      // Login cookie server-e pathanor jonno dorkar.
      // Server ei cookie/session diye user ke chinbe (role check).
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    // Server bondho thakle ba port vul hole ekhane ashbe.
    throw new Error(
      "Server is not reachable. Is banquora_server running on port 5000?"
    )
  }

  // Server sob somoy { success, message, data } shape-e reply dibe.
  const result = (await response.json()) as ApiResponse<T>

  if (!response.ok || !result.success) {
    // Server-er pathano message-tai user ke toast-e dekhabe.
    throw new Error(result.message ?? "Something went wrong. Please try again.")
  }

  return result.data
}
