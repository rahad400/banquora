import { toNextJsHandler } from "better-auth/next-js"
import {
  ensureMongoConnected,
  getAuth,
  isTopologyClosedError,
  resetAuthCache,
} from "@/lib/auth"

// Ekta auth request chalai. Age Mongo connect ready kina nishchit kori,
// tarpor Better Auth handler-ke request ta dei.
async function runAuthRequest(
  request: Request,
  method: "GET" | "POST",
): Promise<Response> {
  await ensureMongoConnected()
  const handler = toNextJsHandler(getAuth())
  return handler[method](request)
}

// Better Auth error throw na kore 500 response-o dite pare, tai
// response body-teo topology bondho howar lekha ache kina dekhi.
async function responseHasTopologyError(
  response: Response,
): Promise<boolean> {
  if (response.status < 500) return false
  try {
    const bodyText = await response.clone().text()
    return isTopologyClosedError(bodyText)
  } catch {
    return false
  }
}

async function handleAuthRequest(
  request: Request,
  method: "GET" | "POST",
): Promise<Response> {
  // Retry-r jonno request-er ekta copy agei rekhe dei, karon
  // body ekbar pora hole abar pora jay na.
  const retryRequest = request.clone()

  try {
    const response = await runAuthRequest(request, method)

    // Topology bondho thakle purano client fele notun client diye
    // ekbar-i retry kori. Ditiyo bar fail hole shei response-i ferot.
    if (await responseHasTopologyError(response)) {
      resetAuthCache()
      return runAuthRequest(retryRequest, method)
    }

    return response
  } catch (error) {
    if (isTopologyClosedError(error)) {
      resetAuthCache()
      return runAuthRequest(retryRequest, method)
    }
    throw error
  }
}

// Handler is created inside each request (lazy), so importing this
// route never crashes when env vars are missing.
export async function GET(request: Request): Promise<Response> {
  return handleAuthRequest(request, "GET")
}

export async function POST(request: Request): Promise<Response> {
  return handleAuthRequest(request, "POST")
}
