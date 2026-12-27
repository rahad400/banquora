// BANQUORA server API connection
// -------------------------------
// Frontend (apps/web) theke Express server (banquora_server)-e
// request pathanor ekmatro jayga ei file.
// Page/component theke direct fetch() na kore lib/services/ er
// function gula use koro — tahole URL bodlale ek jaygay bodlate hobe.

import type { ApiResponse } from "./api-types"

// Server-er address, 3 step-e thik hoy:
// Step 1: .env-e NEXT_PUBLIC_API_URL thakle setai use hobe.
// Step 2: Live (production) hole deployed server use hobe.
// Step 3: Local dev hole nijer PC-r server use hobe.
const LIVE_SERVER_URL = "https://banquora-server.vercel.app"
const LOCAL_SERVER_URL = "http://localhost:8000"

const fallbackUrl =
  process.env.NODE_ENV === "production" ? LIVE_SERVER_URL : LOCAL_SERVER_URL

// Env value clean koro: seshe "/" thakle double slash hoye route 404 hobe.
// Production-e env-e localhost thakleo live server use hobe,
// na hole live site nijer PC-r server khujbe ar token pabe na.
function cleanApiUrl(url: string | undefined): string | null {
  if (!url) return null
  const cleaned = url.trim().replace(/\/+$/, "")
  if (!cleaned) return null
  if (
    process.env.NODE_ENV === "production" &&
    cleaned.includes("localhost")
  ) {
    return null
  }
  return cleaned
}

export const API_BASE_URL =
  cleanApiUrl(process.env.NEXT_PUBLIC_API_URL) ?? fallbackUrl

// Login token browser-e ei naam-e save thake.
const TOKEN_KEY = "banquora_token"

export function saveToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem(TOKEN_KEY)
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
}


// Better Auth JWT 1 ghonta pore expire hoy.
// Token na thakle ba expire-er kache thakle, session theke
// notun token niye save kori. Google login-eo evabe token ashbe.
let lastTokenTryAt = 0

function tokenExpiresSoon(token: string | null): boolean {
  if (!token) return true
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? ""))
    return !payload.exp || payload.exp * 1000 < Date.now() + 120000
  } catch {
    return true
  }
}

async function refreshTokenIfNeeded(): Promise<string | null> {
  const savedToken = getToken()
  if (typeof window === "undefined" || !tokenExpiresSoon(savedToken)) {
    return savedToken
  }
  // Login na thakle prottek public call-e bar bar try korbo na.
  if (Date.now() - lastTokenTryAt < 30000) return savedToken
  lastTokenTryAt = Date.now()
  try {
    const response = await fetch("/api/auth/token")
    if (!response.ok) return savedToken
    const data = (await response.json()) as { token?: string }
    if (data.token) {
      saveToken(data.token)
      return data.token
    }
  } catch {
    // Token na pele purano token diyei try hobe.
  }
  return savedToken
}

interface ApiFetchOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE"
  // POST/PATCH-e je data pathabe (object dile JSON hoye jabe)
  body?: unknown
}

// Sob API call ei helper diye jabe.
// Example: const packages = await apiFetch<CateringPackage[]>("/api/services")
export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {}
): Promise<T> {
  const { method = "GET", body } = options

  // Login thakle token header-e jabe, server user ke chinbe.
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  }
  const token = await refreshTokenIfNeeded()
  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    // Server bondho thakle ba port vul hole ekhane ashbe.
    throw new Error(
      `Server is not reachable (${API_BASE_URL}). Local-e hole banquora_server port 8000-e chalao.`
    )
  }

  // Server sob somoy { success, data } ba { success, message } shape-e reply dey.
  const result = (await response.json()) as ApiResponse<T>

  if (!response.ok || !result.success) {
    // Server-er pathano message-tai user ke toast-e dekhabe.
    throw new Error(result.message ?? "Something went wrong. Please try again.")
  }

  return result.data
}
