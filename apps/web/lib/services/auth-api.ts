// Auth API — server JWT login/register.
// Login hole token browser-e save hoy, apiFetch prottek request-e
// Authorization: Bearer <token> header pathay.

import { API_BASE_URL, apiFetch, getToken, saveToken, removeToken } from "../api"
import type { AuthResult } from "../api-types"

export interface RegisterData {
  fullName: string
  email: string
  password: string
  phone?: string
  address?: string
}

export async function registerUser(data: RegisterData) {
  const result = await apiFetch<AuthResult>("/api/users/register", {
    method: "POST",
    body: data,
  })
  saveToken(result.token)
  return result
}

export async function loginUser(email: string, password: string) {
  const result = await apiFetch<AuthResult>("/api/users/login", {
    method: "POST",
    body: { email, password },
  })
  saveToken(result.token)
  return result
}

// Token sotti save hoise kina check koro.
// Server token na dile clear error dao, chupchap egiye jeo na.
function checkTokenSaved(result: AuthResult): AuthResult {
  if (!result.token || !getToken()) {
    throw new Error(
      "Server login hoise kintu token save hoy nai (" +
        API_BASE_URL +
        "). Abar login koro."
    )
  }
  return result
}

// Better Auth login/register-er pore server JWT token neya hoy,
// jate dashboard API call gula token diye kaj kore.
// Server-e account na thakle age register kore ney.
export async function connectServerAccount(
  email: string,
  password: string,
  fullName?: string
) {
  // Step 1: Age server-e login try koro
  try {
    return checkTokenSaved(await loginUser(email, password))
  } catch (loginError) {
    const loginMessage =
      loginError instanceof Error ? loginError.message : ""

    // Server bondho / route nai hole register-o hobe na.
    // Asol karon-ta clear kore bolo, lukiye rekho na.
    if (
      loginMessage.includes("not reachable") ||
      loginMessage.includes("API route not found")
    ) {
      throw new Error(
        "Server token pawa jay nai: " +
          loginMessage +
          " Server restart kore abar login koro."
      )
    }

    // JWT_SECRET server env-e na thakle token banano jabe na.
    // Register try korle-o same error ashbe, tai ekhanei clear bolo.
    if (loginMessage.includes("JWT_SECRET")) {
      throw new Error(
        "Server token pawa jay nai: server-e JWT_SECRET env set nai. " +
          "Vercel server project-e JWT_SECRET bosiye redeploy koro, " +
          "tarpor logout kore abar login koro."
      )
    }

    // Step 2: Login fail mane server-e account nai ba password mile nai.
    // Account na thakle register kore token nao.
    try {
      return checkTokenSaved(
        await registerUser({
          fullName: fullName ?? email.split("@")[0] ?? "User",
          email,
          password,
        })
      )
    } catch (registerError) {
      const registerMessage =
        registerError instanceof Error ? registerError.message : ""

      if (registerMessage.includes("JWT_SECRET")) {
        throw new Error(
          "Server token pawa jay nai: server-e JWT_SECRET env set nai. " +
            "Vercel server project-e JWT_SECRET bosiye redeploy koro, " +
            "tarpor logout kore abar login koro."
        )
      }

      // Account ache kintu password alada — code password jane na,
      // tai token banano jabe na. User-ke clear kore bolte hobe.
      if (registerMessage.includes("already exists")) {
        throw new Error(
          "Server-e ei email-er account ache, kintu password mile nai. " +
            "Better Auth ar server-e same password use koro, " +
            "ba server account reset koro."
        )
      }

      throw new Error(
        "Server token pawa jay nai (" +
          API_BASE_URL +
          "): " +
          (registerMessage || loginMessage || "unknown error")
      )
    }
  }
}

export function logoutUser() {
  removeToken()
}
