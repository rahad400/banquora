"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, Loader2, Lock } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { BrandLogo } from "@/components/shared/BrandLogo"
import { ThemeToggle } from "@/components/shared/ThemeToggle"
import { useToast } from "@/components/shared/toast"
import { authClient } from "@/lib/auth-client"

const INPUT_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"

export function ResetPasswordForm() {
  const router = useRouter()
  const toast = useToast()
  const searchParams = useSearchParams()

  // Email-er link theke token ashe: /reset-password?token=...
  // Link vul ba expire hole Better Auth error=INVALID_TOKEN pathay.
  const token = searchParams.get("token")
  const linkError = searchParams.get("error")

  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    if (!token) {
      setErrorMessage(
        "This reset link is invalid or has expired. Please request a new one."
      )
      return
    }
    // Register page-er rule: password kompokkhe 8 character.
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.")
      return
    }
    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.")
      return
    }

    setIsSubmitting(true)

    try {
      const result = await authClient.resetPassword({
        newPassword: password,
        token,
      })

      if (result.error) {
        const message =
          result.error.message ??
          "This reset link is invalid or has expired. Please request a new one."
        setErrorMessage(message)
        toast.error(message)
        return
      }

      toast.success("Password updated. Please sign in with your new password.")
      router.push("/login")
      router.refresh()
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
          Set New Password
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Choose a new password for your BANQUORA account.
        </p>
      </div>

      {!token || linkError ? (
        <div className="mt-4 space-y-3">
          <p
            role="alert"
            className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm leading-relaxed text-destructive"
          >
            This reset link is invalid or has expired. Please request a new
            link and use it within 1 hour.
          </p>
          <Link
            href="/forgot-password"
            className="flex h-10 w-full items-center justify-center rounded-lg bg-[#541C2C] text-sm font-semibold text-white transition-all duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
          >
            Request New Link
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
          <div>
            <label
              htmlFor="reset-password"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              New password
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="reset-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  if (errorMessage) setErrorMessage(null)
                }}
                placeholder="At least 8 characters"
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

          <div>
            <label
              htmlFor="reset-confirm-password"
              className="mb-1 block text-xs font-semibold text-foreground"
            >
              Confirm new password
            </label>
            <div className="relative">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              />
              <input
                id="reset-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => {
                  setConfirmPassword(event.target.value)
                  if (errorMessage) setErrorMessage(null)
                }}
                placeholder="Re-enter your new password"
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
                <span>Updating...</span>
              </>
            ) : (
              "Update Password"
            )}
          </Button>
        </form>
      )}

      <p className="mt-3.5 text-center text-xs text-muted-foreground">
        Back to{" "}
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
