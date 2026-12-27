"use client"

import * as React from "react"
import { Award, ImagePlus, Store, Upload } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useToast } from "@/components/shared/toast"
import { useSession } from "@/lib/auth-client"
import type { UserProfile } from "@/lib/api-types"
import { getManagerDashboard } from "@/lib/services/dashboard-api"
import { getProfile, updateProfile } from "@/lib/services/profile-api"

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface UploadApiResponse {
  url?: string
  error?: string
}

interface ProfileFormState {
  businessName: string
  businessDescription: string
  phone: string
  address: string
  imageUrl: string
}

const EMPTY_FORM: ProfileFormState = {
  businessName: "",
  businessDescription: "",
  phone: "",
  address: "",
  imageUrl: "",
}

const inputBaseClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20 disabled:cursor-not-allowed disabled:bg-muted/60 disabled:opacity-80"

const textareaBaseClass =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20 disabled:opacity-60"

const labelClass = "mb-1.5 block text-xs font-semibold text-foreground"

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]
  if (!first) return "BP"
  const last = parts[parts.length - 1]
  if (parts.length === 1 || !last) return first.slice(0, 2).toUpperCase()
  return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
}

function formatJoinedMonth(dateValue?: string): string | null {
  if (!dateValue) return null
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(date)
}

function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Please upload a JPG, PNG, or WebP image."
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Photo must be 5MB or smaller."
  }
  return null
}

async function uploadImageFile(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  })
  const data = (await response.json()) as UploadApiResponse

  if (!response.ok || !data.url) {
    throw new Error(data.error ?? "Photo upload failed. Please try again.")
  }

  return data.url
}

export function ManagerBusinessProfile() {
  const { data: session } = useSession()
  const toast = useToast()

  const [profile, setProfile] = React.useState<UserProfile | null>(null)
  const [savedForm, setSavedForm] = React.useState<ProfileFormState>(EMPTY_FORM)
  const [form, setForm] = React.useState<ProfileFormState>(EMPTY_FORM)

  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)

  const [activePackages, setActivePackages] = React.useState(0)
  const [completedEvents, setCompletedEvents] = React.useState(0)

  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    let mounted = true

    async function loadData() {
      setIsLoading(true)
      const [profileRes, dashboardRes] = await Promise.allSettled([
        getProfile(),
        getManagerDashboard(),
      ])

      if (!mounted) return

      if (profileRes.status === "fulfilled") {
        const user = profileRes.value
        setProfile(user)
        const nextForm: ProfileFormState = {
          businessName: user.businessName ?? "",
          businessDescription: user.businessDescription ?? "",
          phone: user.phone ?? "",
          address: user.address ?? "",
          imageUrl: user.imageUrl ?? "",
        }
        setSavedForm(nextForm)
        setForm(nextForm)
      }

      if (dashboardRes.status === "fulfilled") {
        setActivePackages(dashboardRes.value.totalPackages)
        setCompletedEvents(dashboardRes.value.completedEvents)
      }

      setIsLoading(false)
    }

    void loadData()
    return () => {
      mounted = false
    }
  }, [])

  React.useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview)
      }
    }
  }, [photoPreview])

  function handleSelectPhoto(file: File | null) {
    if (!file) return
    const fileError = validateImageFile(file)
    if (fileError) {
      toast.error(fileError)
      return
    }
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  function handleRemovePhoto() {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoFile(null)
    setPhotoPreview(null)
    setForm((prev) => ({ ...prev, imageUrl: "" }))
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    const droppedFile = event.dataTransfer.files?.[0] ?? null
    handleSelectPhoto(droppedFile)
  }

  function handleCancel() {
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
    }
    setPhotoFile(null)
    setPhotoPreview(null)
    setForm(savedForm)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSaving) return

    if (!form.businessName.trim()) {
      toast.error("Business name is required.")
      return
    }

    setIsSaving(true)
    try {
      let nextImageUrl = form.imageUrl
      if (photoFile) {
        nextImageUrl = await uploadImageFile(photoFile)
      }

      const updated = await updateProfile({
        businessName: form.businessName.trim(),
        businessDescription: form.businessDescription.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        imageUrl: nextImageUrl,
      })

      setProfile(updated)
      const nextSaved: ProfileFormState = {
        businessName: updated.businessName ?? form.businessName.trim(),
        businessDescription:
          updated.businessDescription ?? form.businessDescription.trim(),
        phone: updated.phone ?? form.phone.trim(),
        address: updated.address ?? form.address.trim(),
        imageUrl: updated.imageUrl ?? nextImageUrl,
      }
      setSavedForm(nextSaved)
      setForm(nextSaved)

      if (photoPreview) {
        URL.revokeObjectURL(photoPreview)
      }
      setPhotoFile(null)
      setPhotoPreview(null)

      toast.success("Business profile updated successfully.")
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not save business profile. Please try again."
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const ownerName = profile?.fullName || session?.user?.name || "Partner Owner"
  const ownerEmail = profile?.email || session?.user?.email || ""
  const displayBusinessName = form.businessName.trim() || "Your Catering House"
  const activePhotoSrc = photoPreview || form.imageUrl || null
  const joinedLabel = formatJoinedMonth(profile?.createdAt)

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 pb-8">
      {/* Header */}
      <div>
        <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
          <Store aria-hidden="true" className="size-3.5" />
          Partner Identity
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Business Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage your public catering brand details, kitchen address, and
          contact information shown to customers on BANQUORA.
        </p>
      </div>

      {/* Two-Column Responsive Layout */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Left Identity Summary Card */}
        <aside className="w-full shrink-0 overflow-hidden rounded-2xl border border-border bg-card shadow-xs lg:w-80 xl:w-[340px]">
          <div className="h-48 w-full overflow-hidden bg-muted/60">
            {activePhotoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activePhotoSrc}
                alt={displayBusinessName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-1.5 px-4 text-center text-xs text-muted-foreground">
                <ImagePlus aria-hidden="true" className="size-6" />
                <span>No business photo yet</span>
              </div>
            )}
          </div>

          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-serif text-xl font-bold leading-snug text-foreground">
                  {displayBusinessName}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Owner: {ownerName}
                </p>
              </div>
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-[#541C2C] text-xs font-bold text-[#FAF5ED] dark:bg-[#7D2940]">
                {getInitials(displayBusinessName)}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#C9A24B]/15 px-2.5 py-1 text-xs font-semibold text-[#8A6B22] dark:text-[#D4B05E]">
                <Award aria-hidden="true" className="size-3.5" />
                Catering Manager
              </span>
              {joinedLabel && (
                <span className="inline-flex items-center rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  Joined {joinedLabel}
                </span>
              )}
            </div>

            <div className="my-4 border-t border-border" />

            <dl className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Active Packages</dt>
                <dd className="font-semibold text-foreground">
                  {isLoading ? "—" : activePackages}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Completed Events</dt>
                <dd className="font-semibold text-foreground">
                  {isLoading ? "—" : completedEvents}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Rating</dt>
                <dd className="font-semibold text-[#541C2C] dark:text-[#D4B05E]">
                  —
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        {/* Right Form Card: Business & Account Details */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="min-w-0 flex-1 rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6"
        >
          <div className="border-b border-border pb-4">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Business &amp; Account Details
            </h2>
          </div>

          <div className="mt-5 space-y-5">
            {/* Business Name */}
            <div>
              <label htmlFor="business-name" className={labelClass}>
                Business Name
              </label>
              <input
                id="business-name"
                type="text"
                value={form.businessName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, businessName: e.target.value }))
                }
                placeholder="e.g., Grand Heritage Kitchen"
                disabled={isLoading || isSaving}
                className={inputBaseClass}
              />
            </div>

            {/* Business Description */}
            <div>
              <label htmlFor="business-description" className={labelClass}>
                Business Description
              </label>
              <textarea
                id="business-description"
                rows={3}
                value={form.businessDescription}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    businessDescription: e.target.value,
                  }))
                }
                placeholder="Describe your culinary specialty, service style, and events you cater..."
                disabled={isLoading || isSaving}
                className={textareaBaseClass}
              />
            </div>

            {/* Contact Number + Business Address */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="business-phone" className={labelClass}>
                  Contact Number
                </label>
                <input
                  id="business-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+1 555-0199"
                  disabled={isLoading || isSaving}
                  className={inputBaseClass}
                />
              </div>

              <div>
                <label htmlFor="business-address" className={labelClass}>
                  Business Address
                </label>
                <input
                  id="business-address"
                  type="text"
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                  placeholder="Street address, City, Country"
                  disabled={isLoading || isSaving}
                  className={inputBaseClass}
                />
              </div>
            </div>

            {/* Business Photo / Logo */}
            <div>
              <span className={labelClass}>Business Photo / Logo</span>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={cn(
                    "flex min-h-28 min-w-0 flex-1 flex-col items-start justify-between gap-3 rounded-xl border border-dashed border-input bg-background/60 p-4 transition-colors sm:flex-row sm:items-center",
                    isDragging && "border-[#C9A24B] bg-[#C9A24B]/5"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <ImagePlus aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-foreground sm:text-sm">
                        Drag &amp; drop logo or kitchen photo
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        JPG, PNG, or WebP max 5MB
                      </p>
                    </div>
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isLoading || isSaving}
                    onChange={(e) =>
                      handleSelectPhoto(e.target.files?.[0] ?? null)
                    }
                    className="sr-only"
                    id="business-photo-input"
                  />
                  <button
                    type="button"
                    disabled={isLoading || isSaving}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B] hover:text-[#541C2C] sm:w-auto dark:hover:text-[#D4B05E]"
                  >
                    <Upload aria-hidden="true" className="size-3.5" />
                    Upload Photo
                  </button>
                </div>

                <div className="w-full shrink-0 sm:w-44">
                  <div className="h-28 w-full overflow-hidden rounded-xl border border-border bg-muted/40">
                    {activePhotoSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={activePhotoSrc}
                        alt="Business photo preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-1 px-2 text-center text-[11px] text-muted-foreground">
                        <ImagePlus aria-hidden="true" className="size-4" />
                        <span>No photo</span>
                      </div>
                    )}
                  </div>
                  {activePhotoSrc && (
                    <div className="mt-1.5 flex items-center justify-end gap-2.5 text-xs font-medium">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => fileInputRef.current?.click()}
                        className="text-foreground underline-offset-2 hover:underline"
                      >
                        Change
                      </button>
                      <span className="text-muted-foreground">·</span>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={handleRemovePhoto}
                        className="text-red-600 underline-offset-2 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Account Holder (Read-Only) */}
            <div className="border-t border-border pt-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-foreground">
                  Account Holder (Read-Only)
                </span>
                <span className="text-xs text-muted-foreground">
                  Managed by BANQUORA verification
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="owner-name" className={labelClass}>
                    Personal Name
                  </label>
                  <input
                    id="owner-name"
                    type="text"
                    value={ownerName}
                    disabled
                    readOnly
                    className={inputBaseClass}
                  />
                </div>
                <div>
                  <label htmlFor="owner-email" className={labelClass}>
                    Personal Email
                  </label>
                  <input
                    id="owner-email"
                    type="email"
                    value={ownerEmail}
                    disabled
                    readOnly
                    className={inputBaseClass}
                  />
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                disabled={isSaving}
                onClick={handleCancel}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:opacity-50 sm:w-auto"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || isSaving}
                className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-[#7D2940] dark:hover:bg-[#93324D]"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
