"use client"

// Business Profile — Figma frame layout.
// Step 1: Server theke profile + manager stats load koro
// Step 2: Left card-e live preview, right card-e form
// Step 3: Save chaple logo upload kore profile API-te pathao

import * as React from "react"
import { BadgeCheck, Camera, CloudUpload, Loader2, Upload } from "lucide-react"

import { useToast } from "@/components/shared/toast"
import { getManagerDashboard } from "@/lib/services/dashboard-api"
import { getProfile, updateProfile } from "@/lib/services/profile-api"

interface UploadApiResponse {
  url?: string
  error?: string
}

interface FormValues {
  businessName: string
  description: string
  phone: string
  address: string
  logoUrl: string
  coverUrl: string
}

const emptyValues: FormValues = {
  businessName: "",
  description: "",
  phone: "",
  address: "",
  logoUrl: "",
  coverUrl: "",
}

const inputClass =
  "h-11 w-full rounded-lg border border-[#E7DCC8] bg-[#FBF6EC] px-3.5 text-sm text-[#35121E] outline-none transition placeholder:text-[#35121E]/35 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED] dark:placeholder:text-[#FAF5ED]/35"

async function uploadImageFile(file: File): Promise<string> {
  const formData = new FormData()
  formData.append("file", file)
  const response = await fetch("/api/upload", { method: "POST", body: formData })
  const data = (await response.json()) as UploadApiResponse
  if (!response.ok || !data.url) {
    throw new Error(data.error ?? "Photo upload failed. Please try again.")
  }
  return data.url
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return "B"
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("")
}

function formatJoinedDate(value?: string) {
  if (!value) return ""
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" })
}

export function BusinessProfileForm() {
  const toast = useToast()
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [values, setValues] = React.useState<FormValues>(emptyValues)
  const [savedValues, setSavedValues] = React.useState<FormValues>(emptyValues)
  // Account holder read-only, ar purano business email/city/country preserve
  const [ownerName, setOwnerName] = React.useState("")
  const [ownerEmail, setOwnerEmail] = React.useState("")
  const [joinedDate, setJoinedDate] = React.useState("")
  const [preserved, setPreserved] = React.useState({
    businessEmail: "",
    city: "",
    country: "",
  })
  const [stats, setStats] = React.useState({ activePackages: 0, completedEvents: 0 })
  const [logoFile, setLogoFile] = React.useState<File | null>(null)
  const [logoPreview, setLogoPreview] = React.useState<string | null>(null)
  const [coverFile, setCoverFile] = React.useState<File | null>(null)
  const [coverPreview, setCoverPreview] = React.useState<string | null>(null)
  const [isDragging, setIsDragging] = React.useState(false)
  const logoInputRef = React.useRef<HTMLInputElement>(null)
  const coverInputRef = React.useRef<HTMLInputElement>(null)

  // Step 1: profile + stats load
  React.useEffect(() => {
    let isMounted = true
    Promise.allSettled([getProfile(), getManagerDashboard()])
      .then(([profileResult, dashboardResult]) => {
        if (!isMounted) return
        if (profileResult.status === "fulfilled") {
          const profile = profileResult.value
          const loaded: FormValues = {
            businessName: profile.businessName ?? "",
            description: profile.businessDescription ?? "",
            phone: profile.phone ?? "",
            address: profile.address ?? "",
            logoUrl: profile.imageUrl ?? "",
            coverUrl: profile.businessCoverUrl ?? "",
          }
          setValues(loaded)
          setSavedValues(loaded)
          setOwnerName(profile.fullName ?? "")
          setOwnerEmail(profile.email ?? "")
          setJoinedDate(formatJoinedDate(profile.createdAt))
          setPreserved({
            businessEmail: profile.businessEmail ?? "",
            city: profile.city ?? "",
            country: profile.country ?? "",
          })
        } else {
          toast.error("Could not load business profile.")
        }
        if (dashboardResult.status === "fulfilled") {
          setStats({
            activePackages: dashboardResult.value.totalPackages ?? 0,
            completedEvents: dashboardResult.value.completedEvents ?? 0,
          })
        }
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => {
      isMounted = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function pickLogo(file: File | null) {
    if (file && !file.type.startsWith("image/")) {
      toast.error("Please choose an image file.")
      return
    }
    setLogoFile(file)
    setLogoPreview(file ? URL.createObjectURL(file) : null)
  }

  function pickCover(file: File | null) {
    if (file && !file.type.startsWith("image/")) {
      toast.error("Please choose an image file.")
      return
    }
    setCoverFile(file)
    setCoverPreview(file ? URL.createObjectURL(file) : null)
  }

  function removeCover() {
    setCoverFile(null)
    setCoverPreview(null)
    setField("coverUrl", "")
    if (coverInputRef.current) coverInputRef.current.value = ""
  }

  function removeLogo() {
    setLogoFile(null)
    setLogoPreview(null)
    setField("logoUrl", "")
    if (logoInputRef.current) logoInputRef.current.value = ""
  }

  function handleCancel() {
    setValues(savedValues)
    setLogoFile(null)
    setLogoPreview(null)
    setCoverFile(null)
    setCoverPreview(null)
    if (logoInputRef.current) logoInputRef.current.value = ""
    if (coverInputRef.current) coverInputRef.current.value = ""
  }

  // Step 3: save
  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (values.businessName.trim() === "") {
      toast.error("Please enter your business name.")
      return
    }
    setIsSaving(true)
    try {
      const nextLogoUrl = logoFile ? await uploadImageFile(logoFile) : values.logoUrl
      const nextCoverUrl = coverFile ? await uploadImageFile(coverFile) : values.coverUrl
      const saved = await updateProfile({
        businessName: values.businessName.trim(),
        businessDescription: values.description.trim(),
        phone: values.phone.trim(),
        address: values.address.trim(),
        imageUrl: nextLogoUrl,
        businessCoverUrl: nextCoverUrl,
        businessEmail: preserved.businessEmail,
        city: preserved.city,
        country: preserved.country,
      })
      const nextValues = {
        ...values,
        logoUrl: saved.imageUrl ?? nextLogoUrl,
        coverUrl: saved.businessCoverUrl ?? nextCoverUrl,
      }
      setValues(nextValues)
      setSavedValues(nextValues)
      setLogoFile(null)
      setLogoPreview(null)
      setCoverFile(null)
      setCoverPreview(null)
      toast.success("Business profile saved successfully.")
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save business profile. Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#E7DCC8] bg-card p-8 text-sm text-muted-foreground dark:border-white/10">
        <Loader2 className="size-5 animate-spin text-[#C8A46A]" />
        Loading your business profile...
      </div>
    )
  }

  const shownLogo = logoPreview ?? (values.logoUrl || null)
  const shownCover = coverPreview ?? (values.coverUrl || null)
  const displayName = values.businessName.trim() || "Your Catering Business"

  return (
    <form onSubmit={handleSave} className="grid items-start gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
      {/* Left preview card — Figma moto */}
      <section className="overflow-hidden rounded-2xl border border-[#E7DCC8] bg-card shadow-[0_18px_50px_-28px_rgba(84,28,44,0.4)] dark:border-white/10">
        <div className="relative h-56 bg-gradient-to-br from-[#7D2940] via-[#541C2C] to-[#35121E]">
          {shownCover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shownCover}
              alt="Business cover"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center font-serif text-lg text-[#FAF5ED]/60">
              Business cover
            </div>
          )}
          {/* Cover upload — ager moto visible button cover-er upor */}
          <div className="absolute bottom-3 right-3 flex items-center gap-2">
            {shownCover ? (
              <button
                type="button"
                onClick={removeCover}
                className="inline-flex h-9 items-center rounded-lg bg-black/55 px-3 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/70"
              >
                Remove
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => coverInputRef.current?.click()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-white/95 px-3.5 text-xs font-semibold text-[#541C2C] shadow-md transition hover:bg-white"
            >
              <Camera className="size-4" />
              {shownCover ? "Change cover" : "Upload cover"}
            </button>
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(event) => pickCover(event.target.files?.[0] ?? null)}
            />
          </div>
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-serif text-[28px] font-bold leading-tight text-[#35121E] dark:text-[#FAF5ED]">
                {displayName}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Owner: {ownerName || "—"}
              </p>
            </div>
            {/* Logo add option — circle click korle upload, right field-er sathe sync */}
            <div className="flex shrink-0 flex-col items-center gap-1.5">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                title={shownLogo ? "Change business logo" : "Add business logo"}
                aria-label={shownLogo ? "Change business logo" : "Add business logo"}
                className="group relative flex size-14 items-center justify-center overflow-hidden rounded-full bg-[#541C2C] text-base font-bold text-[#C8A46A] ring-2 ring-[#E7DCC8] transition hover:ring-[#C8A46A] dark:ring-white/15"
              >
                {shownLogo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={shownLogo} alt="Business logo" className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  getInitials(displayName)
                )}
                <span className="absolute inset-x-0 bottom-0 flex items-center justify-center bg-black/55 py-0.5 text-white opacity-0 transition group-hover:opacity-100">
                  <Camera className="size-3.5" />
                </span>
              </button>
              <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                <button type="button" onClick={() => logoInputRef.current?.click()} className="text-[#541C2C] hover:underline dark:text-[#E7C98A]">
                  {shownLogo ? "Change logo" : "Add logo"}
                </button>
                {shownLogo ? (
                  <>
                    <span className="text-muted-foreground">·</span>
                    <button type="button" onClick={removeLogo} className="text-red-600 hover:underline">
                      Remove
                    </button>
                  </>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3E3C3] px-3 py-1 text-xs font-semibold text-[#7D5A1F] dark:bg-[#C8A46A]/20 dark:text-[#E7C98A]">
              <BadgeCheck className="size-3.5" />
              Catering Manager
            </span>
            {joinedDate ? (
              <span className="rounded-full border border-[#E7DCC8] px-3 py-1 text-xs text-muted-foreground dark:border-white/10">
                Joined {joinedDate}
              </span>
            ) : null}
          </div>

          <dl className="mt-6 space-y-3 border-t border-[#E7DCC8] pt-5 text-sm dark:border-white/10">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Active Packages</dt>
              <dd className="font-bold text-[#35121E] dark:text-[#FAF5ED]">{stats.activePackages}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Completed Events</dt>
              <dd className="font-bold text-[#35121E] dark:text-[#FAF5ED]">{stats.completedEvents}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Rating</dt>
              <dd className="font-semibold text-[#7D2940] dark:text-[#E7C98A]">No rating yet</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Right form card — Figma moto */}
      <section className="rounded-2xl border border-[#E7DCC8] bg-card p-6 shadow-[0_18px_50px_-28px_rgba(84,28,44,0.4)] dark:border-white/10 sm:p-8">
        <h2 className="border-b border-[#E7DCC8] pb-4 font-serif text-2xl font-bold text-[#35121E] dark:border-white/10 dark:text-[#FAF5ED]">
          Business &amp; Account Details
        </h2>

        <div className="mt-6 space-y-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Business Name</span>
            <input
              value={values.businessName}
              onChange={(event) => setField("businessName", event.target.value)}
              placeholder="Your catering house"
              className={inputClass}
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Business Description</span>
            <textarea
              value={values.description}
              onChange={(event) => setField("description", event.target.value)}
              placeholder="Tell customers about your catering style, specialties, and the events you serve..."
              rows={4}
              className="w-full rounded-lg border border-[#E7DCC8] bg-[#FBF6EC] px-3.5 py-3 text-sm text-[#35121E] outline-none transition placeholder:text-[#35121E]/35 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED] dark:placeholder:text-[#FAF5ED]/35"
            />
          </label>

          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Contact Number</span>
              <input
                type="tel"
                value={values.phone}
                onChange={(event) => setField("phone", event.target.value)}
                placeholder="+1 ..."
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Business Address</span>
              <input
                value={values.address}
                onChange={(event) => setField("address", event.target.value)}
                placeholder="Street, city, country"
                className={inputClass}
              />
            </label>
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-semibold">Business Photo / Logo</span>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_220px]">
              <div
                onDragOver={(event) => {
                  event.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(event) => {
                  event.preventDefault()
                  setIsDragging(false)
                  pickLogo(event.dataTransfer.files?.[0] ?? null)
                }}
                className={`flex min-h-32 items-center gap-4 rounded-xl border-2 border-dashed p-5 transition ${
                  isDragging
                    ? "border-[#C8A46A] bg-[#F3E3C3]/50"
                    : "border-[#D8C7A5] bg-[#FBF6EC] dark:border-white/15 dark:bg-white/5"
                }`}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#E7DCC8] bg-white text-[#541C2C] dark:border-white/10 dark:bg-white/10 dark:text-[#E7C98A]">
                  <CloudUpload className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium">Drag &amp; drop logo or kitchen photo</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">JPG, PNG, or WebP max 5MB</p>
                </div>
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-[#E7C9D2] bg-[#FBEDEF] px-4 text-sm font-semibold text-[#541C2C] transition hover:bg-[#F6DCE3] dark:border-white/10 dark:bg-white/10 dark:text-[#FAF5ED]"
                >
                  <Upload className="size-4" />
                  Upload Photo
                </button>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) => pickLogo(event.target.files?.[0] ?? null)}
                />
              </div>

              <div>
                <div className="flex h-32 items-center justify-center overflow-hidden rounded-xl bg-[#E9E4DA] dark:bg-white/10">
                  {shownLogo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={shownLogo} alt="Business logo preview" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-sm text-muted-foreground">No photo yet</span>
                  )}
                </div>
                {shownLogo ? (
                  <div className="mt-2 flex justify-end gap-2 text-xs font-semibold">
                    <button type="button" onClick={() => logoInputRef.current?.click()} className="text-[#541C2C] hover:underline dark:text-[#E7C98A]">
                      Change
                    </button>
                    <span className="text-muted-foreground">·</span>
                    <button type="button" onClick={removeLogo} className="text-red-600 hover:underline">
                      Remove
                    </button>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className="border-t border-[#E7DCC8] pt-5 dark:border-white/10">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold">Account Holder (Read-Only)</h3>
              <p className="text-xs text-muted-foreground">Managed by BANQUORA verification</p>
            </div>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Personal Name</span>
                <input value={ownerName} readOnly className={`${inputClass} cursor-not-allowed opacity-80`} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold">Personal Email</span>
                <input value={ownerEmail} readOnly className={`${inputClass} cursor-not-allowed opacity-80`} />
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="h-11 rounded-lg border border-[#E7DCC8] bg-white px-6 text-sm font-semibold text-[#35121E] transition hover:bg-[#FBF6EC] disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white shadow-md transition hover:bg-[#7D2940] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="size-4 animate-spin" /> : null}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </section>
    </form>
  )
}
