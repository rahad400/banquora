"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { BrandLogo } from "@/components/shared/BrandLogo"
import { ThemeToggle } from "@/components/shared/ThemeToggle"
import { useToast } from "@/components/shared/toast"
import { authClient } from "@/lib/auth-client"
import { connectServerAccount } from "@/lib/services/auth-api"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"

export function LoginForm() {
  const router = useRouter()
  const toast = useToast()

  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  // Token bridge fail hole page-e theke karon dekhabe,
  // user chaile tobei dashboard-e jabe.
  const [bridgeFailed, setBridgeFailed] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)
    setBridgeFailed(false)

    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.")
      return
    }
    if (!password) {
      setErrorMessage("Please enter your password.")
      return
    }

    setIsSubmitting(true)

    try {
      // callbackURL dile Better Auth nijei home-e redirect kore dey,
      // tokhon niche server token neyar code cholar agei page bodle jay
      // ar token save hoy na. Tai redirect amra nije kori, token save-er pore.
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      })

      if (result.error) {
        const message =
          result.error.message ?? "Could not sign you in. Please try again."
        setErrorMessage(message)
        toast.error(message)
        return
      }

      // Server JWT token neya (dashboard API-r jonno).
      // Redirect-er agei await — token save na hole egobe na.
      try {
        await connectServerAccount(email.trim(), password)
      } catch (serverError) {
        // Asol karon page-e rekhe dao. Age success toast + redirect
        // error-ta lukiye felto, tai karon bojha jeto na.
        const serverMessage =
          serverError instanceof Error
            ? serverError.message
            : "Server connection failed."
        toast.error("Signed in, but " + serverMessage, 20000)
        setErrorMessage(serverMessage)
        setBridgeFailed(true)
        return
      }

      toast.success("Welcome back!")
      router.push("/")
      router.refresh()
    } catch {
      const message = "Something went wrong. Please try again."
      setErrorMessage(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage(null)
    setIsGoogleLoading(true)

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      })
      if (result?.error) {
        const message =
          result.error.message ?? "Google sign-in failed. Please try again."
        setErrorMessage(message)
        toast.error(message)
        setIsGoogleLoading(false)
      }
    } catch {
      const message = "Google sign-in failed. Please try again."
      setErrorMessage(message)
      toast.error(message)
      setIsGoogleLoading(false)
    }
  }

  function handleForgotPassword() {
    toast.info(
      "Password reset is not available yet. Please contact hello@banquora.com."
    )
  }

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <BrandLogo />
        <ThemeToggle />
      </div>

      <div className="mt-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
          Welcome Back
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Sign in to view your event bookings, saved menus, and tasting
          schedule.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              placeholder="you@example.com"
              className={`${INPUT_CLASS} pr-3.5 pl-10`}
            />
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between gap-4">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-foreground"
            >
              Password
            </label>
            <button
              type="button"
              onClick={handleForgotPassword}
              className="text-xs font-semibold text-[#541C2C] transition-colors hover:underline dark:text-[#D4B05E]"
            >
              Forgot password?
            </button>
          </div>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              placeholder="Enter your password"
              className={`${INPUT_CLASS} pr-10 pl-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errorMessage}
          </p>
        )}

        {bridgeFailed && (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              router.push("/")
              router.refresh()
            }}
            className="h-10 w-full rounded-lg text-sm font-semibold"
          >
            Continue without server token
          </Button>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="h-10 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-white transition-all duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
        >
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="my-3.5 flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
          Or
        </span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="outline"
        disabled={isSubmitting || isGoogleLoading}
        onClick={handleGoogleSignIn}
        className="h-10 w-full gap-2.5 rounded-lg border-border bg-white text-sm font-semibold text-foreground transition-all duration-150 hover:bg-secondary/60 active:scale-[0.98] dark:bg-background dark:text-[#FAF5ED]"
      >
        {isGoogleLoading ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.65z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3c-1.07.72-2.44 1.15-4.05 1.15-3.11 0-5.75-2.1-6.69-4.93H1.3v3.09A11.99 11.99 0 0 0 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.31 14.31A7.22 7.22 0 0 1 4.93 12c0-.8.14-1.58.38-2.31V6.6H1.3A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.3 5.4l4.01-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0A11.99 11.99 0 0 0 1.3 6.6l4.01 3.09C6.25 6.87 8.89 4.77 12 4.77z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </Button>

      <p className="mt-3.5 text-center text-xs text-muted-foreground">
        New here?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#541C2C] transition-colors hover:underline dark:text-[#D4B05E]"
        >
          Create account
        </Link>
      </p>
    </div>
  )
}
