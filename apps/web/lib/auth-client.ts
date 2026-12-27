import { inferAdditionalFields, jwtClient } from "better-auth/client/plugins"
import { createAuthClient } from "better-auth/react"
import type { Auth } from "./auth"

// Same-origin client: no baseURL needed, requests go to
// /api/auth on whatever domain the site is running on.
export const authClient = createAuthClient({
  plugins: [inferAdditionalFields<Auth>(), jwtClient()],
})

export const { signIn, signUp, useSession, signOut } = authClient
