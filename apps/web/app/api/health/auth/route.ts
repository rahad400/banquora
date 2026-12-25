import { MongoClient } from "mongodb"

// TODO: temporary diagnostic endpoint for the sign-up 500.
// Remove before submission. It never returns secret values,
// only whether each env var is present.
export const dynamic = "force-dynamic"

interface EnvReport {
  MONGODB_URI: boolean
  MONGODB_URL: boolean
  BETTER_AUTH_SECRET: boolean
  BETTER_AUTH_URL: string | null
  GOOGLE_CLIENT_ID: boolean
  GOOGLE_CLIENT_SECRET: boolean
  IMGBB_API_KEY: boolean
}

interface MongoReport {
  ok: boolean
  errorName?: string
  errorMessage?: string
}

function sanitizeErrorMessage(message: string): string {
  return message
    .replace(/mongodb(\+srv)?:\/\/\S+/gi, "[redacted]")
    .slice(0, 300)
}

async function checkMongo(uri: string | undefined): Promise<MongoReport> {
  if (!uri) {
    return {
      ok: false,
      errorName: "MissingEnv",
      errorMessage: "MONGODB_URI / MONGODB_URL env var is not set",
    }
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
  try {
    await client.connect()
    await client.db().admin().ping()
    return { ok: true }
  } catch (error) {
    if (error instanceof Error) {
      return {
        ok: false,
        errorName: error.name,
        errorMessage: sanitizeErrorMessage(error.message),
      }
    }
    return { ok: false, errorName: "UnknownError" }
  } finally {
    await client.close().catch(() => undefined)
  }
}

export async function GET(): Promise<Response> {
  const mongoUri = process.env.MONGODB_URI ?? process.env.MONGODB_URL

  const env: EnvReport = {
    MONGODB_URI: Boolean(process.env.MONGODB_URI),
    MONGODB_URL: Boolean(process.env.MONGODB_URL),
    BETTER_AUTH_SECRET: Boolean(process.env.BETTER_AUTH_SECRET),
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? null,
    GOOGLE_CLIENT_ID: Boolean(process.env.GOOGLE_CLIENT_ID),
    GOOGLE_CLIENT_SECRET: Boolean(process.env.GOOGLE_CLIENT_SECRET),
    IMGBB_API_KEY: Boolean(process.env.IMGBB_API_KEY),
  }

  const mongo: MongoReport = await checkMongo(mongoUri)

  return Response.json({ env, mongo })
}
