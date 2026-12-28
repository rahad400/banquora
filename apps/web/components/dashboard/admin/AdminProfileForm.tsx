"use client"

// Admin Profile — Figma frame 34 onujayi, real data diye.
// Step 1: Session + server profile theke name/email/photo/joined boshao
// Step 2: Photo change/remove preview dekhao (upload field, URL na)
// Step 3: Save chaple BetterAuth + server profile update koro
//         Poriborton na thakle API call na kore info toast dekhao
// Email + role locked — profile theke bodlano jabe na.

import * as React from "react"
import { useRouter } from "next/navigation"
import { Lock, Save, ShieldCheck, Upload } from "lucide-react"

import { useToast } from "@/components/shared/toast"
import { authClient, useSession } from "@/lib/auth-client"
import { getProfile, updateProfile } from "@/lib/services/profile-api"
import {
  AdminAvatar,
  AdminBadge,
  AdminHeading,
  AdminLoading,
  DetailRow,
  StatusPill,
  adminInputClass,
  formatDate,
} from "./AdminShared"

interface UploadApiResponse {
  url?: string
  error?: string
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

export function AdminProfileForm() {
  const toast = useToast()
  const router = useRouter()
  const { data: session, isPending: isSessionLoading } = useSession()

  const [name, setName] = React.useState("")
  const [photoUrl, setPhotoUrl] = React.useState("")
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [isPhotoRemoved, setIsPhotoRemoved] = React.useState(false)
  const [joinedAt, setJoinedAt] = React.useState<string | undefined>()
  const [savedValues, setSavedValues] = React.useState({
    name: "",
    photoUrl: "",
  })
  const [isSaving, setIsSaving] = React.useState(false)
  const [isProfileLoaded, setIsProfileLoaded] = React.useState(false)

  const email = session?.user?.email ?? ""

  // Step 1: session ashle name/photo, server theke joined date boshao
  React.useEffect(() => {
    if (!session?.user || isProfileLoaded) return
    const sessionName = session.user.name ?? ""
    const sessionPhoto = session.user.image ?? ""
    setName(sessionName)
    setPhotoUrl(sessionPhoto)
    setJoinedAt(
      session.user.createdAt
        ? new Date(session.user.createdAt).toISOString()
        : undefined
    )
    setSavedValues({ name: sessionName, photoUrl: sessionPhoto })

    getProfile()
      .then((profile) => {
        const nextName = sessionName || profile.fullName || ""
        const nextPhoto = sessionPhoto || profile.imageUrl || ""
        setName(nextName)
        setPhotoUrl(nextPhoto)
        setJoinedAt(profile.createdAt)
        setSavedValues({ name: nextName, photoUrl: nextPhoto })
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

      // Display name + photo BetterAuth account-e save hoy
      const result = await authClient.updateUser({
        name: name.trim(),
        image: nextPhotoUrl || undefined,
      })
      if (result.error) {
        throw new Error(
          result.error.message ?? "Could not save profile. Please try again."
        )
      }

      // Server profile-eo name + photo sync rakho
      await updateProfile({ fullName: name.trim(), imageUrl: nextPhotoUrl })

      setPhotoUrl(nextPhotoUrl)
      setPhotoFile(null)
      setPhotoPreview(null)
      setIsPhotoRemoved(false)
      setSavedValues({ name: name.trim(), photoUrl: nextPhotoUrl })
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

  if (isSessionLoading) return <AdminLoading />

  const shownPhoto = photoPreview ?? (photoUrl || null)

  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow="Account & Governance"
        title="Admin Profile"
        description="Manage your BANQUORA administrator display identity and avatar. Core role and organization email are locked for platform security."
        right={
          <AdminBadge>
            <ShieldCheck className="size-4 shrink-0 text-[#A8843C]" />
            Platform Admin · USD Governance
          </AdminBadge>
        }
      />

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {/* Left identity card */}
        <section className="rounded-2xl border border-[#E5D8C8] bg-card p-6 text-center dark:border-border">
          <div className="relative mx-auto w-fit">
            <AdminAvatar name={name || email} imageUrl={shownPhoto} size="lg" />
            <span className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-full bg-[#541C2C] text-[#E5C77B]">
              <ShieldCheck className="size-3.5" />
            </span>
          </div>
          <h2 className="mt-4 font-serif text-xl font-bold break-words">
            {name || "Platform Admin"}
          </h2>
          <p className="mt-0.5 text-sm break-all text-muted-foreground">
            {email}
          </p>
          <div className="mt-3">
            <StatusPill label="Platform Admin" />
          </div>
          <div className="mt-5 border-t border-[#EFE6D8] pt-2 text-left dark:border-border">
            <DetailRow label="Joined" value={formatDate(joinedAt)} />
            <DetailRow label="Settlement Currency" value="USD ($)" />
            <DetailRow
              label="Access Scope"
              value={
                <span className="text-[#8A6A1F] dark:text-[#E5C77B]">
                  Full Platform
                </span>
              }
            />
          </div>
        </section>

        {/* Right profile details form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-[#E5D8C8] bg-card p-6 lg:col-span-2 dark:border-border"
        >
          <h2 className="font-serif text-xl font-bold">Profile Details</h2>
          <p className="mt-1 border-b border-[#EFE6D8] pb-4 text-sm text-muted-foreground dark:border-border">
            Update your display name and profile photo. Changes take effect
            across the BANQUORA Admin Portal.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Full Name
              </span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                className={adminInputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 flex items-center justify-between text-sm font-medium">
                Email Address
                <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                  <Lock className="size-3" /> Read-only
                </span>
              </span>
              <input
                value={email}
                readOnly
                className={`${adminInputClass} cursor-not-allowed opacity-70`}
              />
            </label>
          </div>

          <div className="mt-4">
            <span className="mb-1.5 block text-sm font-medium">
              Assigned Role
            </span>
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-[#E5D8C8] bg-[#FAF5ED] px-3.5 py-3 dark:border-border dark:bg-white/5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#35121E] px-3 py-1 text-[11px] font-bold text-[#E5C77B]">
                <Lock className="size-3" /> Platform Admin
              </span>
              <span className="flex-1 text-sm text-muted-foreground">
                Locked · Cannot be modified from profile settings
              </span>
              <ShieldCheck className="size-4 text-[#A8843C]" />
            </div>
          </div>

          <div className="mt-4">
            <span className="mb-1.5 block text-sm font-medium">
              Profile Photo
            </span>
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-[#E5D8C8] bg-[#FAF5ED] p-4 dark:border-border dark:bg-white/5">
              <AdminAvatar
                name={name || email}
                imageUrl={shownPhoto}
                size="lg"
              />
              <div>
                <div className="flex flex-wrap gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5D8C8] bg-card px-3 py-1.5 text-xs font-semibold transition hover:border-[#C8A46A] dark:border-border">
                    <Upload className="size-3.5" /> Change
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
                      className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/50"
                    >
                      Remove
                    </button>
                  ) : null}
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Drag &amp; drop an image or browse · JPG, PNG, or WebP max 5MB
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2 border-t border-[#EFE6D8] pt-5 dark:border-border">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-lg border border-[#E5D8C8] px-5 py-2.5 text-sm font-semibold transition hover:border-[#C8A46A] dark:border-border"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#541C2C] px-5 py-2.5 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438] disabled:opacity-50"
            >
              <Save className="size-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
