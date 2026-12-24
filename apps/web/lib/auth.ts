import { betterAuth } from "better-auth"
import { mongodbAdapter } from "better-auth/adapters/mongodb"
import { nextCookies } from "better-auth/next-js"
import { MongoClient } from "mongodb"

const mongoUri = process.env.MONGODB_URI

if (!mongoUri) {
    throw new Error("Missing MONGODB_URI environment variable")
}

const globalForMongo = globalThis as typeof globalThis & {
    __banquoraMongoClient?: MongoClient
}

const client =
    globalForMongo.__banquoraMongoClient ?? new MongoClient(mongoUri)

if (process.env.NODE_ENV !== "production") {
    globalForMongo.__banquoraMongoClient = client
}

const db = client.db()

export const auth = betterAuth({
    database: mongodbAdapter(db, {
        client,
    }),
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
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
    },
    plugins: [nextCookies()],
})
