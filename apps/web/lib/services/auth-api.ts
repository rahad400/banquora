// Auth API — Better Auth theke JWT token neya hoy.
// Express server JWKS public key diye token verify kore,
// tai server-e alada JWT_SECRET lage na.

import { authClient } from "../auth-client"
import { getToken, removeToken, saveToken } from "../api"

// Login/register-er pore Better Auth session theke JWT nao,
// browser-e save koro. apiFetch prottek request-e
// Authorization: Bearer <token> header pathabe.
export async function connectServerAccount(): Promise<string> {
  // Step 1: Better Auth-ke token dao bolo (/api/auth/token)
  const { data, error } = await authClient.token()

  if (error || !data?.token) {
    throw new Error(
      "Better Auth token pawa jay nai. Logout kore abar login koro."
    )
  }

  // Step 2: Token save koro, save hoise kina check koro
  saveToken(data.token)

  if (!getToken()) {
    throw new Error("Token save hoy nai. Abar login koro.")
  }

  return data.token
}

export function logoutUser() {
  removeToken()
}
