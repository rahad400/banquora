import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { jwt } from "better-auth/plugins"
import { MongoClient } from "mongodb"
import { sendResetPasswordEmail } from "./send-reset-email"

type AuthInstance = ReturnType<typeof createAuth>

// Serverless (Vercel)-e ekta function instance onek request handle kore.
// Tai client + auth global-e cache kori, jate prottek request-e notun
// connection na khule. Kintu cache kora client-er topology bondho hoye
// gele (MongoTopologyClosedError) shei purano client-i bar bar fail kore,
// tai reset korar bebostha niche ache.
const globalForAuth = globalThis as typeof globalThis & {
    __banquoraMongoClient?: MongoClient
    __banquoraMongoConnectPromise?: Promise<MongoClient>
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

    const client = new MongoClient(mongoUri, {
        // Serverless-er jonno choto pool: beshi connection khulle Atlas
        // limit-e atke jete pare.
        maxPoolSize: 5,
        minPoolSize: 0,
    })
    globalForAuth.__banquoraMongoClient = client
    return client
}

// Step 1: connect() ekbar-i chalai, promise-ta cache kori.
// Ekshathe onek request ashle sobai eki promise-er jonno wait korbe,
// alada alada connect hobe na.
export async function ensureMongoConnected(): Promise<MongoClient> {
    const client = getMongoClient()

    if (!globalForAuth.__banquoraMongoConnectPromise) {
        globalForAuth.__banquoraMongoConnectPromise = client.connect()
    }

    try {
        return await globalForAuth.__banquoraMongoConnectPromise
    } catch (error) {
        // Connect fail hole cache clear kori, jate porer request
        // ekdom notun client diye abar try korte pare.
        resetAuthCache()
        throw error
    }
}

// Step 2: purano (bondho) client + auth fele dei.
// Porer getAuth() call-e notun client ar notun auth toiri hobe.
// Note: ekhane client.close() kori na — bondho topology-te close
// dorkar nai, ar vul kore live client close korle baki request fail korbe.
export function resetAuthCache(): void {
    globalForAuth.__banquoraMongoClient = undefined
    globalForAuth.__banquoraMongoConnectPromise = undefined
    globalForAuth.__banquoraAuth = undefined
}

// Step 3: error-ta topology bondho howar karone kina check kori.
export function isTopologyClosedError(error: unknown): boolean {
    const message =
        error instanceof Error ? error.message : String(error ?? "")
    return (
        message.includes("MongoTopologyClosedError") ||
        message.includes("Topology is closed") ||
        message.includes("topology was destroyed")
    )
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
            // Register page-er rule-er sathe miliye minimum 8 character.
            minPasswordLength: 8,
            // Forgot password: Better Auth token + link baniye dey,
            // amra shudhu Gmail diye email-ta pathai.
            // Link 1 ghonta valid, tarpor notun kore request korte hobe.
            resetPasswordTokenExpiresIn: 60 * 60,
            // Password bodlale purano sob login session batil hoye jabe.
            revokeSessionsOnPasswordReset: true,
            sendResetPassword: async ({ user, url }) => {
                await sendResetPasswordEmail({
                    email: user.email,
                    name: user.name,
                    url,
                })
            },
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
