import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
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
        database: mongodbAdapter(client.db('banquora'), {
            client,
        }),
        secret: process.env.BETTER_AUTH_SECRET,
        // Step 1: site address. Vercel-e BETTER_AUTH_URL live domain,
        // local-e localhost. Dui naam-i support kori jate env naam
        // mismatch-e login 403 na khay.
        baseURL:
            process.env.BETTER_AUTH_URL ??
            process.env.NEXT_PUBLIC_BETTER_AUTH_URL ??
            (process.env.NODE_ENV === "production"
                ? "https://banquora-phi.vercel.app"
                : "http://localhost:3000"),
        // Step 2: kon domain theke login request ashle biswas korbo.
        // Live domain ekhane na thakle Better Auth 403 dey.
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
        plugins: [
            // Express server-er jonno JWT token. Token-e email + role thakbe,
            // server JWKS public key diye verify korbe. JWT_SECRET lagbe na.
            jwt({
                jwt: {
                    expirationTime: "1h",
                    definePayload: ({ user }) => ({
                        email: user.email,
                        name: user.name,
                        role: (user as { role?: string }).role ?? "customer",
                    }),
                },
            }),
            nextCookies(),
        ],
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
