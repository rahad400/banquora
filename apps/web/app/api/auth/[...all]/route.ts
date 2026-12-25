import { toNextJsHandler } from "better-auth/next-js"
import { getAuth } from "@/lib/auth"

// Handler is created inside each request (lazy), so importing this
// route never crashes when env vars are missing.
export async function GET(request: Request): Promise<Response> {
  const handler = toNextJsHandler(getAuth())
  return handler.GET(request)
}

export async function POST(request: Request): Promise<Response> {
  const handler = toNextJsHandler(getAuth())
  return handler.POST(request)
}
