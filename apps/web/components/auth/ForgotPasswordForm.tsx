"use client"

import * as React from "react"
import Link from "next/link"
import { Loader2, Mail } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { BrandLogo } from "@/components/shared/BrandLogo"
import { ThemeToggle } from "@/components/shared/ThemeToggle"
import { useToast } from "@/components/shared/toast"
import { authClient } from "@/lib/auth-client"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"

export function ForgotPasswordForm() {
  const toast = useToast()

  const [email, setEmail] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)
  const [isSent, setIsSent] = React.useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    setIsSubmitting(true)

    try {
      // Better Auth reset token baniye email pathabe.
      // Email-er link click korle user /reset-password page-e ashbe.
      const result = await authClient.requestPasswordReset({
        email: email.trim(),
        redirectTo: "/reset-password",
      })

      if (result.error) {
        const message =
          result.error.message ??
          "Could not send the reset email. Please try again."
        setErrorMessage(message)
        toast.error(message)
        return
      }

      // Generic message: ei email-e account ache kina seta boli na,
      // na hole onno keu bujhe felbe kon email registered.
      setIsSent(true)
      toast.success("If an account exists, a reset link is on its way.")
    } catch {
      const message = "Something went wrong. Please try again."
      setErrorMessage(message)
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="w-full max-w-[440px] rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <BrandLogo />
        <ThemeToggle />
      </div>

      <div className="mt-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
          Forgot Password
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Enter your account email and we will send you a link to set a new
          password.
        </p>
      </div>

      {isSent ? (
        <div className="mt-4 space-y-3">
          <p className="rounded-lg border border-[#C9A24B]/50 bg-[#FAF5ED] p-3 text-sm leading-relaxed text-[#541C2C] dark:bg-[#26151B] dark:text-[#FAF5ED]">
            If an account exists for this email, a password reset link has
            been sent. Please check your inbox (and spam folder). The link
            is valid for 1 hour.
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsSent(false)}
            className="h-10 w-full rounded-lg text-sm font-semibold"
          >
            Send Again
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
          <div>
            <label
              htmlFor="forgot-email"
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
                id="forgot-email"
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

          {errorMessage && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {errorMessage}
            </p>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="h-10 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-white transition-all duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
          >
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : (
              "Send Reset Link"
            )}
          </Button>
        </form>
      )}

      <p className="mt-3.5 text-center text-xs text-muted-foreground">
        Remember your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#541C2C] transition-colors hover:underline dark:text-[#D4B05E]"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
