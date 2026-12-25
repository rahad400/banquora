import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { MongoClient } from "mongodb"

type AuthInstance = ReturnType<typeof createAuth>

const globalForAuth = globalThis as typeof globalThis & {
    __banquoraMongoClient?: MongoClient
    __banquoraAuth?: AuthInstance
}

function getMongoClient(): MongoClient {
    if (globalForAuth.__banquoraMongoClient) {
        return globalForAuth.__banquoraMongoClient
    }

    const mongoUri = process.env.MONGODB_URI ?? process.env.MONGODB_URL
    if (!mongoUri) {
        throw new Error("Missing MONGODB_URI (or MONGODB_URL) in apps/web/.env")
    }

    const client = new MongoClient(mongoUri)
    globalForAuth.__banquoraMongoClient = client
    return client
}

function createAuth() {
    const client = getMongoClient()
    const googleClientId = process.env.GOOGLE_CLIENT_ID
    const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET

    return betterAuth({
        database: mongodbAdapter(client.db(), {
            client,
        }),
        secret: process.env.BETTER_AUTH_SECRET,
        baseURL:
            process.env.BETTER_AUTH_URL ?? process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
        trustedOrigins: [
            "http://localhost:3000",
            "https://banquora-phi.vercel.app",
        ],

        emailAndPassword: {
            enabled: true,
        },
        user: {
            additionalFields: {
                role: {
                    type: "string",
                    required: false,
                    defaultValue: "customer",
                    input: false,
                },
            },
        },
        // Google login only when both keys exist. Passing undefined
        // clientId/clientSecret makes BetterAuth fail at startup.
        ...(googleClientId && googleClientSecret
            ? {
                socialProviders: {
                    google: {
                        clientId: googleClientId,
                        clientSecret: googleClientSecret,
                    },
                },
            }
            : {}),
        plugins: [nextCookies()],
    })
}

// Lazy: auth is created on the first auth request, not at import time,
// so a missing env var cannot crash the whole app/build.
export function getAuth(): AuthInstance {
    if (!globalForAuth.__banquoraAuth) {
        globalForAuth.__banquoraAuth = createAuth()
    }
    return globalForAuth.__banquoraAuth
}

export type Auth = AuthInstance
