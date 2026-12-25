import { createAuthClient } from "better-auth/react"

// Same-origin client: no baseURL needed, requests go to
// /api/auth on whatever domain the site is running on.
export const authClient = createAuthClient()

export const { signIn, signUp, useSession, signOut } = authClient
