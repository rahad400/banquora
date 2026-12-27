"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  RotateCcw,
  Upload,
  User,
  X,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { BrandLogo } from "@/components/shared/BrandLogo"
import { ThemeToggle } from "@/components/shared/ThemeToggle"
import { useToast } from "@/components/shared/toast"
import { authClient } from "@/lib/auth-client"
import { connectServerAccount } from "@/lib/services/auth-api"

const MAX_PHOTO_SIZE_BYTES = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

interface UploadResponse {
  url?: string
  error?: string
}

export function RegisterForm() {
  const router = useRouter()
  const toast = useToast()
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const [name, setName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [confirmPassword, setConfirmPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false)
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [photoName, setPhotoName] = React.useState<string | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = React.useState(false)
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null)

  React.useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview)
      }
    }
  }, [photoPreview])

  function handleSelectedFile(file: File | null) {
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrorMessage("Please upload a JPG, PNG, or WebP image.")
      return
    }
    if (file.size > MAX_PHOTO_SIZE_BYTES) {
      setErrorMessage("Profile photo must be 5MB or smaller.")
      return
    }

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
    }

    setErrorMessage(null)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setPhotoName(file.name)
  }

  function handleFileInputChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null
    handleSelectedFile(file)
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0] ?? null
    handleSelectedFile(file)
  }

  function handleRemovePhoto() {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoFile(null)
    setPhotoPreview(null)
    setPhotoName(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage(null)

    if (!name.trim()) {
      setErrorMessage("Please enter your full name.")
      return
    }
    if (!EMAIL_PATTERN.test(email.trim())) {
      setErrorMessage("Please enter a valid email address.")
      return
    }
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
      let imageUrl: string | undefined

      if (photoFile) {
        const uploadData = new FormData()
        uploadData.append("file", photoFile)
        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: uploadData,
        })
        const uploadResult = (await uploadResponse.json()) as UploadResponse

        if (!uploadResponse.ok || !uploadResult.url) {
          const message =
            uploadResult.error ??
            "Photo upload failed. Please try again, or remove the photo to continue."
          setErrorMessage(message)
          toast.error(message)
          return
        }
        imageUrl = uploadResult.url
      }

      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        ...(imageUrl ? { image: imageUrl } : {}),
      })

      if (result.error) {
        const message =
          result.error.message ??
          "Could not create your account. Please try again."
        setErrorMessage(message)
        toast.error(message)
        return
      }

      // Server JWT token neya (dashboard API-r jonno)
      try {
        await connectServerAccount(email.trim(), password, name.trim())
      } catch {
        toast.error(
          "Account created, but server connection failed. Is banquora_server running?"
        )
      }

      toast.success("Account created. Welcome to BANQUORA!")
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

  async function handleGoogleSignUp() {
    setErrorMessage(null)
    setIsGoogleLoading(true)

    try {
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      })
      if (result?.error) {
        const message =
          result.error.message ?? "Google sign-up failed. Please try again."
        setErrorMessage(message)
        toast.error(message)
        setIsGoogleLoading(false)
      }
    } catch {
      const message = "Google sign-up failed. Please try again."
      setErrorMessage(message)
      toast.error(message)
      setIsGoogleLoading(false)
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
          Create Your Account
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          Create a customer account to book curated catering packages and manage
          your events.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
        <div>
          <label
            htmlFor="register-name"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            Full name
          </label>
          <input
            id="register-name"
            name="name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (errorMessage) setErrorMessage(null)
            }}
            placeholder="Enter your full name"
            className="h-10 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"
          />
        </div>

        <div>
          <label
            htmlFor="register-email"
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
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              placeholder="you@example.com"
              className="h-10 w-full rounded-lg border border-input bg-background pr-3.5 pl-10 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              placeholder="Minimum 8 characters"
              className="h-10 w-full rounded-lg border border-input bg-background pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"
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
            htmlFor="register-confirm-password"
            className="mb-1 block text-xs font-semibold text-foreground"
          >
            Confirm password
          </label>
          <div className="relative">
            <RotateCcw
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              id="register-confirm-password"
              name="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                if (errorMessage) setErrorMessage(null)
              }}
              placeholder="Re-enter your password"
              className="h-10 w-full rounded-lg border border-input bg-background pr-10 pl-10 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/25"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((prev) => !prev)}
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {showConfirmPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
        </div>

        <div>
          <span className="mb-1 block text-xs font-semibold text-foreground">
            Profile photo{" "}
            <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <div
            onDragOver={(event) => {
              event.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "flex items-center gap-3 rounded-xl border border-dashed bg-background/70 p-2.5 transition-colors",
              isDragging
                ? "border-[#C9A24B] bg-[#F5EFE6]/70 dark:bg-[#2F1921]"
                : "border-border"
            )}
          >
            <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary/70 text-muted-foreground">
              {photoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={photoPreview}
                  alt="Selected profile preview"
                  className="size-full object-cover"
                />
              ) : (
                <User aria-hidden="true" className="size-4" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  id="register-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileInputChange}
                  className="sr-only"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-7 gap-1.5 rounded-lg border-border bg-card px-2.5 text-xs font-semibold text-foreground hover:bg-secondary/60"
                >
                  <Upload aria-hidden="true" className="size-3.5" />
                  <span>{photoPreview ? "Change Photo" : "Upload Photo"}</span>
                </Button>

                {photoPreview && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    aria-label="Remove selected photo"
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <X className="size-3.5" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              <p className="mt-1 truncate text-[11px] text-muted-foreground">
                {photoName ??
                  "Drag & drop an image or browse · JPG, PNG, or WebP max 5MB"}
              </p>
            </div>
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {errorMessage}
          </p>
        )}

        <Button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="h-10 w-full rounded-lg bg-[#541C2C] text-sm font-semibold text-white transition-all duration-150 hover:bg-[#421522] active:scale-[0.98] dark:bg-[#7D2940] dark:text-[#FAF5ED] dark:hover:bg-[#91314B]"
        >
          {isSubmitting ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            "Create Account"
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
        onClick={handleGoogleSignUp}
        className="h-10 w-full gap-2.5 rounded-lg border-border bg-white text-sm font-semibold text-foreground transition-all duration-150 hover:bg-secondary/60 active:scale-[0.98] dark:bg-background dark:text-[#FAF5ED]"
      >
        {isGoogleLoading ? (
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-4"
          >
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
        <span>Sign up with Google</span>
      </Button>

      <p className="mt-3.5 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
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
