"use client"

// Business Profile form — manager-er catering business info.
// Step 1: Server theke profile load kore form-e boshao
// Step 2: Logo/cover photo select korle preview dekhao
// Step 3: Save chaple photo upload kore profile API-te pathao

import * as React from "react"
import {
  Building2,
  Camera,
  Globe2,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  User,
} from "lucide-react"

import { useToast } from "@/components/shared/toast"
import { getProfile, updateProfile } from "@/lib/services/profile-api"

interface UploadApiResponse {
  url?: string
  error?: string
}

const inputClass =
  "h-11 w-full rounded-xl border border-[#E7DCC8] bg-[#FFFDF8] px-3.5 pl-10 text-sm text-[#35121E] outline-none transition placeholder:text-[#35121E]/35 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED] dark:placeholder:text-[#FAF5ED]/35"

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

function Field({
  label,
  icon,
  children,
}: {
  label: string
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      <span className="relative block">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#C8A46A]">
          {icon}
        </span>
        {children}
      </span>
    </label>
  )
}

export function BusinessProfileForm() {
  const toast = useToast()
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)

  const [businessName, setBusinessName] = React.useState("")
  const [ownerName, setOwnerName] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [city, setCity] = React.useState("")
  const [country, setCountry] = React.useState("")
  const [description, setDescription] = React.useState("")

  const [logoUrl, setLogoUrl] = React.useState("")
  const [coverUrl, setCoverUrl] = React.useState("")
  const [logoFile, setLogoFile] = React.useState<File | null>(null)
  const [coverFile, setCoverFile] = React.useState<File | null>(null)
  const [logoPreview, setLogoPreview] = React.useState<string | null>(null)
  const [coverPreview, setCoverPreview] = React.useState<string | null>(null)

  // Step 1: profile load
  React.useEffect(() => {
    let isMounted = true
    getProfile()
      .then((profile) => {
        if (!isMounted) return
        setBusinessName(profile.businessName ?? "")
        setOwnerName(profile.fullName ?? "")
        setEmail(profile.businessEmail ?? profile.email ?? "")
        setPhone(profile.phone ?? "")
        setCity(profile.city ?? "")
        setCountry(profile.country ?? "")
        setDescription(profile.businessDescription ?? "")
        setLogoUrl(profile.imageUrl ?? "")
        setCoverUrl(profile.businessCoverUrl ?? "")
      })
      .catch((error: unknown) => {
        if (!isMounted) return
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not load business profile."
        )
      })
      .finally(() => {
        if (isMounted) setIsLoading(false)
      })
    return () => {
      isMounted = false
    }
    // toast stable na holeo ekbar-i load hobe
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function pickPhoto(
    file: File | null,
    setFile: (file: File | null) => void,
    setPreview: (url: string | null) => void
  ) {
    setFile(file)
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  // Step 3: save
  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (businessName.trim() === "") {
      toast.error("Please enter your business name.")
      return
    }
    setIsSaving(true)
    try {
      const nextLogoUrl = logoFile ? await uploadImageFile(logoFile) : logoUrl
      const nextCoverUrl = coverFile
        ? await uploadImageFile(coverFile)
        : coverUrl

      const saved = await updateProfile({
        businessName: businessName.trim(),
        fullName: ownerName.trim(),
        businessEmail: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        country: country.trim(),
        businessDescription: description.trim(),
        imageUrl: nextLogoUrl,
        businessCoverUrl: nextCoverUrl,
      })

      setLogoUrl(saved.imageUrl ?? nextLogoUrl)
      setCoverUrl(saved.businessCoverUrl ?? nextCoverUrl)
      setLogoFile(null)
      setCoverFile(null)
      setLogoPreview(null)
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

  const shownCover = coverPreview ?? (coverUrl || null)
  const shownLogo = logoPreview ?? (logoUrl || null)
  const initials = (businessName || ownerName || "B").trim().charAt(0).toUpperCase()

  if (isLoading) {
    return (
      <div className="flex items-center gap-3 rounded-3xl border border-[#E7DCC8] bg-card p-8 text-sm text-muted-foreground dark:border-white/10">
        <Loader2 className="size-5 animate-spin text-[#C8A46A]" />
        Loading your business profile...
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSave}
      className="overflow-hidden rounded-3xl border border-[#E7DCC8] bg-card shadow-[0_18px_50px_-24px_rgba(84,28,44,0.35)] dark:border-white/10"
    >
      {/* Cover + logo */}
      <div className="relative h-44 bg-gradient-to-r from-[#35121E] via-[#541C2C] to-[#7D2940] sm:h-52">
        {shownCover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={shownCover}
            alt="Business cover"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#35121E]/70 via-transparent to-transparent" />
        <label className="absolute right-4 top-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-black/35 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/50">
          <ImagePlus className="size-4" />
          Change cover
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) =>
              pickPhoto(event.target.files?.[0] ?? null, setCoverFile, setCoverPreview)
            }
          />
        </label>
        <div className="absolute -bottom-10 left-6 flex items-end gap-4 sm:left-8">
          <div className="relative">
            {shownLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shownLogo}
                alt="Business logo"
                className="size-24 rounded-3xl border-4 border-card object-cover shadow-lg"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-3xl border-4 border-card bg-[#541C2C] font-serif text-4xl font-bold text-[#C8A46A] shadow-lg">
                {initials}
              </div>
            )}
            <label
              aria-label="Upload business logo"
              className="absolute -bottom-2 -right-2 flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#C8A46A] text-[#35121E] shadow-md transition hover:bg-[#D4B05E]"
            >
              <Camera className="size-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  pickPhoto(event.target.files?.[0] ?? null, setLogoFile, setLogoPreview)
                }
              />
            </label>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6 pt-14 sm:p-8 sm:pt-14">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#35121E] dark:text-[#FAF5ED]">
            {businessName || "Your Catering Business"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Customers see these details on your packages.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Business name" icon={<Building2 className="size-4" />}>
            <input
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              placeholder="Your catering house"
              className={inputClass}
            />
          </Field>
          <Field label="Owner name" icon={<User className="size-4" />}>
            <input
              value={ownerName}
              onChange={(event) => setOwnerName(event.target.value)}
              placeholder="Your name"
              className={inputClass}
            />
          </Field>
          <Field label="Business email" icon={<Mail className="size-4" />}>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="hello@yourbusiness.com"
              className={inputClass}
            />
          </Field>
          <Field label="Phone" icon={<Phone className="size-4" />}>
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+1 ..."
              className={inputClass}
            />
          </Field>
          <Field label="City" icon={<MapPin className="size-4" />}>
            <input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="City"
              className={inputClass}
            />
          </Field>
          <Field label="Country" icon={<Globe2 className="size-4" />}>
            <input
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              placeholder="Country"
              className={inputClass}
            />
          </Field>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">
            About your business
          </span>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Tell customers about your catering style, specialties, and experience..."
            rows={4}
            className="w-full rounded-xl border border-[#E7DCC8] bg-[#FFFDF8] px-3.5 py-3 text-sm text-[#35121E] outline-none transition placeholder:text-[#35121E]/35 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED] dark:placeholder:text-[#FAF5ED]/35"
          />
        </label>

        <div className="flex flex-wrap items-center gap-3 border-t border-[#E7DCC8] pt-5 dark:border-white/10">
          <button
            type="submit"
            disabled={isSaving}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#541C2C] px-6 text-sm font-semibold text-white shadow-md transition hover:bg-[#7D2940] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#7D2940] dark:hover:bg-[#541C2C]"
          >
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
          <p className="text-xs text-muted-foreground">
            Logo and cover are upload fields — never a photo URL.
          </p>
        </div>
      </div>
    </form>
  )
}
