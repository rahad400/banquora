"use client"

// Manager-er personal Profile form — Business Profile theke alada.
// Step 1: Login session + server profile theke name/email/phone/photo boshao
// Step 2: Photo select korle preview dekhao
// Step 3: Save chaple photo upload kore BetterAuth + server profile update koro

import * as React from "react"
import { useRouter } from "next/navigation"
import { Camera, Loader2, Mail, Phone, Save, User } from "lucide-react"

import { useToast } from "@/components/shared/toast"
import { authClient, useSession } from "@/lib/auth-client"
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

export function ManagerProfileForm() {
  const toast = useToast()
  const router = useRouter()
  const { data: session, isPending: isSessionLoading } = useSession()

  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [photoUrl, setPhotoUrl] = React.useState("")
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [isSaving, setIsSaving] = React.useState(false)
  const [isProfileLoaded, setIsProfileLoaded] = React.useState(false)

  const email = session?.user?.email ?? ""

  // Step 1: session ashle name/photo, server theke phone boshao
  React.useEffect(() => {
    if (!session?.user || isProfileLoaded) return
    setName(session.user.name ?? "")
    setPhotoUrl(session.user.image ?? "")
    getProfile()
      .then((profile) => {
        setPhone(profile.phone ?? "")
        if (!session.user.name && profile.fullName) {
          setName(profile.fullName)
        }
      })
      .catch(() => {
        // Phone load na holeo name/photo edit kora jabe
      })
      .finally(() => setIsProfileLoaded(true))
  }, [session, isProfileLoaded])

  function pickPhoto(file: File | null) {
    setPhotoFile(file)
    setPhotoPreview(file ? URL.createObjectURL(file) : null)
  }

  // Step 3: save
  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (name.trim() === "") {
      toast.error("Please enter your name.")
      return
    }
    setIsSaving(true)
    try {
      const nextPhotoUrl = photoFile
        ? await uploadImageFile(photoFile)
        : photoUrl

      // Personal name + photo BetterAuth account-e save hoy
      const result = await authClient.updateUser({
        name: name.trim(),
        image: nextPhotoUrl || undefined,
      })
      if (result.error) {
        throw new Error(
          result.error.message ?? "Could not save profile. Please try again."
        )
      }

      // Phone server profile-e save hoy (business logo field touch kori na)
      await updateProfile({
        fullName: name.trim(),
        phone: phone.trim(),
      })

      setPhotoUrl(nextPhotoUrl)
      setPhotoFile(null)
      setPhotoPreview(null)
      toast.success("Profile saved successfully.")
      router.refresh()
    } catch (error: unknown) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not save profile. Please try again."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const shownPhoto = photoPreview ?? (photoUrl || null)
  const initials = (name || email || "M")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  if (isSessionLoading) {
    return (
      <div className="flex items-center gap-3 rounded-3xl border border-[#E7DCC8] bg-card p-8 text-sm text-muted-foreground dark:border-white/10">
        <Loader2 className="size-5 animate-spin text-[#C8A46A]" />
        Loading your profile...
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSave}
      className="max-w-3xl overflow-hidden rounded-3xl border border-[#E7DCC8] bg-card shadow-[0_18px_50px_-24px_rgba(84,28,44,0.35)] dark:border-white/10"
    >
      {/* Cover + avatar */}
      <div className="relative h-36 bg-gradient-to-r from-[#35121E] via-[#541C2C] to-[#7D2940] sm:h-44">
        <div className="absolute inset-0 bg-gradient-to-t from-[#35121E]/70 via-transparent to-transparent" />
        <div className="absolute -bottom-10 left-6 sm:left-8">
          <div className="relative">
            {shownPhoto ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={shownPhoto}
                alt="Profile photo"
                referrerPolicy="no-referrer"
                className="size-24 rounded-full border-4 border-card object-cover shadow-lg"
              />
            ) : (
              <div className="flex size-24 items-center justify-center rounded-full border-4 border-card bg-[#541C2C] font-serif text-3xl font-bold text-[#C8A46A] shadow-lg">
                {initials}
              </div>
            )}
            <label
              aria-label="Upload profile photo"
              className="absolute -bottom-1 -right-1 flex size-9 cursor-pointer items-center justify-center rounded-full bg-[#C8A46A] text-[#35121E] shadow-md transition hover:bg-[#D4B05E]"
            >
              <Camera className="size-4" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) =>
                  pickPhoto(event.target.files?.[0] ?? null)
                }
              />
            </label>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6 pt-14 sm:p-8 sm:pt-14">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-serif text-2xl font-bold text-[#35121E] dark:text-[#FAF5ED]">
              {name || "Your Profile"}
            </h2>
            <span className="rounded-full bg-[#541C2C]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#541C2C] dark:bg-[#C9A24B]/15 dark:text-[#D4B05E]">
              Catering Manager
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Your personal account details. Business details live in Business
            Profile.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">
              Full name
            </span>
            <span className="relative block">
              <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#C8A46A]" />
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                placeholder="Your full name"
                className={inputClass}
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">
              Email
            </span>
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#C8A46A]" />
              <input
                type="email"
                value={email}
                readOnly
                autoComplete="email"
                title="Email cannot be changed here"
                className={`${inputClass} cursor-not-allowed opacity-70`}
              />
            </span>
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-foreground">
              Phone
            </span>
            <span className="relative block">
              <Phone className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[#C8A46A]" />
              <input
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                autoComplete="tel"
                placeholder="+1 ..."
                className={inputClass}
              />
            </span>
          </label>
        </div>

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
            Photo is an upload field — never a photo URL. Email stays fixed
            for account safety.
          </p>
        </div>
      </div>
    </form>
  )
}
