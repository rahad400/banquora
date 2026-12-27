"use client"

// Customer Profile — Figma layout, real data diye.
// Step 1: Session + server profile theke name/email/phone/address/photo/joined boshao
// Step 2: Photo upload / drag-drop / remove preview dekhao
// Step 3: Save chaple photo upload kore BetterAuth + server profile update koro
//         Poriborton na thakle API call na kore info toast dekhao

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  BadgeCheck,
  Loader2,
  Lock,
  Phone,
  Save,
  Upload,
} from "lucide-react"
import { motion, useReducedMotion } from "motion/react"

import { useToast } from "@/components/shared/toast"
import { authClient, useSession } from "@/lib/auth-client"
import { getProfile, updateProfile } from "@/lib/services/profile-api"

interface UploadApiResponse {
  url?: string
  error?: string
}

const inputClass =
  "h-11 w-full rounded-lg border border-[#E7DCC8] bg-[#FFFDF8] px-3.5 text-sm text-[#35121E] outline-none transition placeholder:text-[#35121E]/35 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED] dark:placeholder:text-[#FAF5ED]/35"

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

function formatMemberSince(value: string | Date | undefined): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" })
}

export function CustomerProfileForm() {
  const toast = useToast()
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const { data: session, isPending: isSessionLoading } = useSession()

  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [address, setAddress] = React.useState("")
  const [city, setCity] = React.useState("")
  const [photoUrl, setPhotoUrl] = React.useState("")
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [isPhotoRemoved, setIsPhotoRemoved] = React.useState(false)
  const [joinedAt, setJoinedAt] = React.useState<string | Date | undefined>()
  const [savedValues, setSavedValues] = React.useState({
    name: "",
    phone: "",
    address: "",
    photoUrl: "",
  })
  const [isSaving, setIsSaving] = React.useState(false)
  const [isProfileLoaded, setIsProfileLoaded] = React.useState(false)

  const email = session?.user?.email ?? ""

  // Step 1: session ashle name/photo, server theke phone/address/joined boshao
  React.useEffect(() => {
    if (!session?.user || isProfileLoaded) return
    const sessionName = session.user.name ?? ""
    const sessionPhoto = session.user.image ?? ""
    setName(sessionName)
    setPhotoUrl(sessionPhoto)
    setJoinedAt(session.user.createdAt)
    setSavedValues({
      name: sessionName,
      phone: "",
      address: "",
      photoUrl: sessionPhoto,
    })

    getProfile()
      .then((profile) => {
        const nextName = sessionName || profile.fullName || ""
        const nextPhone = profile.phone ?? ""
        const nextAddress = profile.address ?? ""
        const nextPhoto = sessionPhoto || profile.imageUrl || ""
        const nextCity = [profile.city, profile.country]
          .filter(Boolean)
          .join(", ")
        setName(nextName)
        setPhone(nextPhone)
        setAddress(nextAddress)
        setCity(nextCity)
        setPhotoUrl(nextPhoto)
        setJoinedAt(profile.createdAt ?? session.user.createdAt)
        setSavedValues({
          name: nextName,
          phone: nextPhone,
          address: nextAddress,
          photoUrl: nextPhoto,
        })
      })
      .catch(() => {
        // Server profile load na holeo session data edit kora jabe
      })
      .finally(() => setIsProfileLoaded(true))
  }, [session, isProfileLoaded])

  // Step 2: photo pick / remove
  function pickPhoto(file: File | null) {
    if (!file) return
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Please choose a JPG, PNG, or WebP image.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo must be 5MB or smaller.")
      return
    }
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
    setIsPhotoRemoved(false)
  }

  function removePhoto() {
    setPhotoFile(null)
    setPhotoPreview(null)
    setPhotoUrl("")
    setIsPhotoRemoved(true)
  }

  function handleCancel() {
    setName(savedValues.name)
    setPhone(savedValues.phone)
    setAddress(savedValues.address)
    setPhotoUrl(savedValues.photoUrl)
    setPhotoFile(null)
    setPhotoPreview(null)
    setIsPhotoRemoved(false)
  }

  // Step 3: save
  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (name.trim() === "") {
      toast.error("Please enter your full name.")
      return
    }

    // Poriborton na thakle API call na kore info toast dekhao
    const hasChanges =
      photoFile !== null ||
      isPhotoRemoved ||
      name.trim() !== savedValues.name.trim() ||
      phone.trim() !== savedValues.phone.trim() ||
      address.trim() !== savedValues.address.trim() ||
      photoUrl !== savedValues.photoUrl
    if (!hasChanges) {
      toast.info("No changes to save. Profile already up to date.")
      return
    }

    setIsSaving(true)
    try {
      const nextPhotoUrl = photoFile
        ? await uploadImageFile(photoFile)
        : isPhotoRemoved
          ? ""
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

      // Phone + address + photo server profile-e save hoy
      await updateProfile({
        fullName: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        imageUrl: nextPhotoUrl,
      })

      setPhotoUrl(nextPhotoUrl)
      setPhotoFile(null)
      setPhotoPreview(null)
      setIsPhotoRemoved(false)
      setSavedValues({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        photoUrl: nextPhotoUrl,
      })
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
  const initials = (name || email || "C")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")

  const fadeUp = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.45, ease: "easeOut" as const },
      }

  if (isSessionLoading) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[#E7DCC8] bg-card p-8 text-sm text-muted-foreground dark:border-white/10">
        <Loader2 className="size-5 animate-spin text-[#C8A46A]" />
        Loading your profile...
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#A8823F]">
          Account Settings
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-[#35121E] dark:text-[#FAF5ED] sm:text-4xl">
          My Profile
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="grid items-start gap-6 lg:grid-cols-[320px_minmax(0,1fr)]"
      >
        {/* Left identity card */}
        <motion.aside
          {...fadeUp}
          className="overflow-hidden rounded-2xl border border-[#E7DCC8] bg-card text-center shadow-[0_18px_50px_-28px_rgba(84,28,44,0.35)] dark:border-white/10"
        >
          <div className="h-24 bg-[#541C2C] dark:bg-[#35121E]" />
          <div className="px-6 pb-6">
            <div className="relative mx-auto -mt-14 w-fit">
              {shownPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={shownPhoto}
                  alt="Profile photo"
                  referrerPolicy="no-referrer"
                  className="size-28 rounded-full border-4 border-card object-cover shadow-md"
                />
              ) : (
                <div className="flex size-28 items-center justify-center rounded-full border-4 border-card bg-[#541C2C] font-serif text-4xl font-bold text-[#C8A46A] shadow-md">
                  {initials}
                </div>
              )}
            </div>

            <h2 className="mt-4 font-serif text-2xl font-bold break-words text-[#35121E] dark:text-[#FAF5ED]">
              {name || "Customer"}
            </h2>
            <p className="mt-1 text-sm break-all text-muted-foreground">
              {email}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#C8A46A]/20 px-3 py-1 text-[11px] font-semibold text-[#7D5A1E] dark:text-[#D4B05E]">
              <BadgeCheck className="size-3.5" />
              Customer
            </span>

            <dl className="mt-6 space-y-3 border-t border-[#E7DCC8] pt-5 text-left text-sm dark:border-white/10">
              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-muted-foreground">Member Since</dt>
                <dd className="text-right font-semibold text-foreground">
                  {formatMemberSince(joinedAt)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-muted-foreground">Phone</dt>
                <dd className="text-right font-semibold break-all text-foreground">
                  {phone.trim() || "Not provided yet"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="shrink-0 text-muted-foreground">City</dt>
                <dd className="text-right font-semibold break-words text-foreground">
                  {city || "Not provided yet"}
                </dd>
              </div>
            </dl>
          </div>
        </motion.aside>

        {/* Right personal information card */}
        <motion.section
          {...fadeUp}
          transition={
            reduceMotion
              ? undefined
              : { duration: 0.45, ease: "easeOut", delay: 0.08 }
          }
          className="min-w-0 rounded-2xl border border-[#E7DCC8] bg-card p-5 shadow-[0_18px_50px_-28px_rgba(84,28,44,0.35)] dark:border-white/10 sm:p-8"
        >
          <h2 className="font-serif text-2xl font-bold text-[#35121E] dark:text-[#FAF5ED]">
            Personal Information
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Update your contact details and default event address for faster
            catering reservations.
          </p>

          <div className="mt-6 space-y-5 border-t border-[#E7DCC8] pt-6 dark:border-white/10">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block min-w-0">
                <span className="mb-1.5 block text-sm font-semibold text-foreground">
                  Full Name
                </span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  placeholder="Your full name"
                  className={inputClass}
                />
              </label>

              <label className="block min-w-0">
                <span className="mb-1.5 flex items-center justify-between gap-2 text-sm font-semibold text-foreground">
                  Email Address
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <Lock className="size-3" /> Read-only
                  </span>
                </span>
                <input
                  type="email"
                  value={email}
                  readOnly
                  autoComplete="email"
                  title="Email cannot be changed here"
                  className={`${inputClass} cursor-not-allowed bg-[#F7F0E1] opacity-80 dark:bg-white/5`}
                />
              </label>
            </div>

            <div className="grid items-start gap-4 sm:grid-cols-2">
              <label className="block min-w-0">
                <span className="mb-1.5 block text-sm font-semibold text-foreground">
                  Phone / Contact Info
                </span>
                <span className="relative block">
                  <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#C8A46A]" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    autoComplete="tel"
                    placeholder="+1 ..."
                    className={`${inputClass} pl-10`}
                  />
                </span>
              </label>

              <div className="min-w-0">
                <span className="mb-1.5 block text-sm font-semibold text-foreground">
                  Profile Photo
                </span>
                <div
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault()
                    pickPhoto(event.dataTransfer.files?.[0] ?? null)
                  }}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-dashed border-[#C8A46A]/60 bg-[#FFFDF8] p-3.5 dark:border-[#C8A46A]/30 dark:bg-white/5"
                >
                  {shownPhoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={shownPhoto}
                      alt="Profile photo preview"
                      referrerPolicy="no-referrer"
                      className="size-12 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#541C2C] font-serif text-base font-bold text-[#C8A46A]">
                      {initials}
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[#E7DCC8] bg-card px-3.5 text-xs font-semibold text-foreground transition hover:border-[#C8A46A] active:scale-[0.97] motion-reduce:transition-none dark:border-white/10">
                        <Upload className="size-3.5" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={(event) =>
                            pickPhoto(event.target.files?.[0] ?? null)
                          }
                        />
                      </label>
                      {shownPhoto ? (
                        <button
                          type="button"
                          onClick={removePhoto}
                          className="inline-flex h-9 items-center rounded-lg border border-red-200 bg-red-50 px-3.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 active:scale-[0.97] motion-reduce:transition-none dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300"
                        >
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Drag &amp; drop or browse · JPG, PNG, or WebP max 5MB
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-foreground">
                Default Event &amp; Contact Address
              </span>
              <textarea
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                autoComplete="street-address"
                rows={3}
                placeholder="Your default event address"
                className="w-full resize-y rounded-lg border border-[#E7DCC8] bg-[#FFFDF8] px-3.5 py-3 text-sm text-[#35121E] outline-none transition placeholder:text-[#35121E]/35 focus:border-[#C8A46A] focus:ring-2 focus:ring-[#C8A46A]/25 dark:border-white/10 dark:bg-white/5 dark:text-[#FAF5ED] dark:placeholder:text-[#FAF5ED]/35"
              />
            </label>
          </div>

          <div className="mt-7 flex flex-wrap justify-end gap-3 border-t border-[#E7DCC8] pt-5 dark:border-white/10">
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSaving}
              className="inline-flex h-11 items-center rounded-xl border border-[#E7DCC8] bg-card px-6 text-sm font-semibold text-foreground transition hover:border-[#C8A46A] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:border-white/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#541C2C] px-6 text-sm font-semibold text-white shadow-md transition hover:bg-[#7D2940] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none dark:bg-[#7D2940] dark:hover:bg-[#541C2C]"
            >
              {isSaving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </motion.section>
      </form>
    </div>
  )
}
