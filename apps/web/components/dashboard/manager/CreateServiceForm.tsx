"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, ImagePlus, Plus, Trash2, Upload } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useToast } from "@/components/shared/toast"
import type { PackageMenuItem } from "@/lib/api-types"
import {
  createService,
  getServiceById,
  updateService,
} from "@/lib/services/services-api"
import { getToken } from "@/lib/api" 

const CATEGORIES = [
  "Wedding",
  "Corporate",
  "Family",
  "Birthday",
  "Outdoor",
] as const

const PRICE_TIERS = [12, 20, 32, 45] as const

const FOOD_CATEGORIES = [
  "Starter",
  "Main Course",
  "Side Dish",
  "Dessert",
  "Beverage",
] as const

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface MenuItemDraft {
  id: string
  name: string
  category: string
  shortDescription: string
  photoFile: File | null
  photoPreview: string | null
  // Edit mode-e server-e age theke save kora dish photo URL.
  existingPhotoUrl: string | null
}

interface FormErrors {
  name?: string
  category?: string
  description?: string
  packagePhoto?: string
  pricePerPerson?: string
  minGuests?: string
  menuItems?: Record<string, string>
}

// Edit mode-e load howa original value, no-change check-er jonno.
interface SavedPackageSnapshot {
  name: string
  category: string
  description: string
  pricePerPerson: string
  minGuests: string
  additionalInfo: string
  coverUrl: string | null
  menuItems: {
    name: string
    category: string
    shortDescription: string
    photoUrl: string | null
  }[]
}

interface UploadApiResponse {
  url?: string
  error?: string
}

const inputBaseClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20 disabled:opacity-60"

const textareaBaseClass =
  "w-full rounded-lg border border-input bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-[#C9A24B] focus:outline-none focus:ring-2 focus:ring-[#C9A24B]/20 disabled:opacity-60"

const labelClass = "mb-1.5 block text-xs font-semibold text-foreground"

function createEmptyMenuItem(index: number): MenuItemDraft {
  return {
    id: `menu-item-${index}-${Date.now()}`,
    name: "",
    category: "Main Course",
    shortDescription: "",
    photoFile: null,
    photoPreview: null,
    existingPhotoUrl: null,
  }
}

function revokePreviewUrl(url: string | null) {
  // Server URL revoke kora jabe na, shudhu browser blob preview.
  if (url?.startsWith("blob:")) revokePreviewUrl(url)
}

function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Please upload a JPG, PNG, or WebP image."
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 5MB or smaller."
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

export function CreateServiceForm({ serviceId }: { serviceId?: string }) {
  const isEditMode = Boolean(serviceId)
  const router = useRouter()
  const toast = useToast()

  const [name, setName] = React.useState("")
  const [category, setCategory] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [pricePerPerson, setPricePerPerson] = React.useState("")
  const [minGuests, setMinGuests] = React.useState("")
  const [additionalInfo, setAdditionalInfo] = React.useState("")

  const [packagePhotoFile, setPackagePhotoFile] = React.useState<File | null>(
    null
  )
  const [packagePhotoPreview, setPackagePhotoPreview] = React.useState<
    string | null
  >(null)
  const [isDraggingCover, setIsDraggingCover] = React.useState(false)
  const [existingCoverUrl, setExistingCoverUrl] = React.useState<string | null>(
    null
  )
  const [isLoadingService, setIsLoadingService] = React.useState(isEditMode)

  const [menuItems, setMenuItems] = React.useState<MenuItemDraft[]>(() => [
    createEmptyMenuItem(1),
  ])

  const [errors, setErrors] = React.useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = React.useState(false)

  const savedSnapshotRef = React.useRef<SavedPackageSnapshot | null>(null)
  const coverInputRef = React.useRef<HTMLInputElement | null>(null)
  const nextItemCounter = React.useRef(2)

  // Edit mode: server theke package ene form-e bosai, dish photo shoho.
  React.useEffect(() => {
    if (!serviceId) return
    let isActive = true
    getServiceById(serviceId)
      .then((service) => {
        if (!isActive) return
        setName(service.serviceName)
        setCategory(service.category)
        setDescription(service.description)
        setPricePerPerson(String(service.pricePerPerson))
        setMinGuests(String(service.minGuests))
        setExistingCoverUrl(service.imageUrl || null)
        setPackagePhotoPreview(service.imageUrl || null)
        const loadedItems = (service.menuItems ?? []).map((item, index) => ({
          id: `menu-item-${index + 1}-${Date.now()}`,
          name: item.name,
          category: item.category ?? "Main Course",
          shortDescription: item.description ?? item.shortDescription ?? "",
          photoFile: null,
          photoPreview: item.imageUrl ?? item.photo ?? null,
          existingPhotoUrl: item.imageUrl ?? item.photo ?? null,
        }))
        setMenuItems(loadedItems.length > 0 ? loadedItems : [createEmptyMenuItem(1)])
        nextItemCounter.current = loadedItems.length + 1
        // Original value mone rakhi, Save-e change hoise kina bujhbo.
        savedSnapshotRef.current = {
          name: service.serviceName.trim(),
          category: service.category,
          description: service.description.trim(),
          pricePerPerson: String(service.pricePerPerson),
          minGuests: String(service.minGuests),
          additionalInfo: additionalInfo.trim(),
          coverUrl: service.imageUrl || null,
          menuItems: loadedItems.map((item) => ({
            name: item.name.trim(),
            category: item.category,
            shortDescription: item.shortDescription.trim(),
            photoUrl: item.existingPhotoUrl,
          })),
        }
      })
      .catch((error) => {
        toast.error(
          error instanceof Error ? error.message : "Could not load package."
        )
      })
      .finally(() => {
        if (isActive) setIsLoadingService(false)
      })
    return () => {
      isActive = false
    }
    // toast stable dhore ekbar load kori
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serviceId])

  // Clean up object URLs on unmount
  React.useEffect(() => {
    return () => {
      if (packagePhotoPreview) {
        revokePreviewUrl(packagePhotoPreview)
      }
      menuItems.forEach((item) => {
        if (item.photoPreview) {
          revokePreviewUrl(item.photoPreview)
        }
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSelectCoverFile(file: File | null) {
    if (!file) return
    const fileError = validateImageFile(file)
    if (fileError) {
      toast.error(fileError)
      return
    }
    if (packagePhotoPreview) {
      revokePreviewUrl(packagePhotoPreview)
    }
    setPackagePhotoFile(file)
    setPackagePhotoPreview(URL.createObjectURL(file))
    setErrors((prev) => ({ ...prev, packagePhoto: undefined }))
  }

  function handleRemoveCoverPhoto() {
    if (packagePhotoPreview) {
      revokePreviewUrl(packagePhotoPreview)
    }
    setPackagePhotoFile(null)
    setPackagePhotoPreview(null)
    setExistingCoverUrl(null)
    if (coverInputRef.current) {
      coverInputRef.current.value = ""
    }
  }

  function handleCoverDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDraggingCover(false)
    const droppedFile = event.dataTransfer.files?.[0] ?? null
    handleSelectCoverFile(droppedFile)
  }

  function handleAddMenuItem() {
    const item = createEmptyMenuItem(nextItemCounter.current)
    nextItemCounter.current += 1
    setMenuItems((prev) => [...prev, item])
  }

  function handleRemoveMenuItem(id: string) {
    if (menuItems.length <= 1) {
      toast.info("Include at least one menu item in the package.")
      return
    }
    const target = menuItems.find((item) => item.id === id)
    if (target?.photoPreview) {
      revokePreviewUrl(target.photoPreview)
    }
    setMenuItems((prev) => prev.filter((item) => item.id !== id))
    setErrors((prev) => {
      if (!prev.menuItems) return prev
      const nextMenuErrors = { ...prev.menuItems }
      delete nextMenuErrors[id]
      return { ...prev, menuItems: nextMenuErrors }
    })
  }

  function handleUpdateMenuItem(
    id: string,
    field: "name" | "category" | "shortDescription",
    value: string
  ) {
    setMenuItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    )
    if (field === "name") {
      setErrors((prev) => {
        if (!prev.menuItems?.[id]) return prev
        const nextMenuErrors = { ...prev.menuItems }
        delete nextMenuErrors[id]
        return { ...prev, menuItems: nextMenuErrors }
      })
    }
  }

  function handleSelectDishPhoto(id: string, file: File | null) {
    if (!file) return
    const fileError = validateImageFile(file)
    if (fileError) {
      toast.error(fileError)
      return
    }
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        if (item.photoPreview) {
          revokePreviewUrl(item.photoPreview)
        }
        return {
          ...item,
          photoFile: file,
          photoPreview: URL.createObjectURL(file),
        }
      })
    )
  }

  function handleRemoveDishPhoto(id: string) {
    setMenuItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item
        if (item.photoPreview) {
          revokePreviewUrl(item.photoPreview)
        }
        return {
          ...item,
          photoFile: null,
          photoPreview: null,
          existingPhotoUrl: null,
        }
      })
    )
  }

  function validateForm(): boolean {
    const nextErrors: FormErrors = {}

    if (!name.trim()) {
      nextErrors.name = "Package name is required."
    }
    if (!category) {
      nextErrors.category = "Select a category."
    }
    if (!description.trim()) {
      nextErrors.description = "Description is required."
    }
    if (!packagePhotoFile && !existingCoverUrl) {
      nextErrors.packagePhoto = "Package photo is required."
    }

    const parsedPrice = Number(pricePerPerson)
    if (
      !pricePerPerson ||
      !PRICE_TIERS.includes(parsedPrice as (typeof PRICE_TIERS)[number])
    ) {
      nextErrors.pricePerPerson = "Select a USD per-person tier."
    }

    const parsedMinGuests = Number(minGuests)
    if (
      !minGuests ||
      !Number.isInteger(parsedMinGuests) ||
      parsedMinGuests < 1
    ) {
      nextErrors.minGuests = "Enter a valid minimum guest count."
    }

    const menuErrors: Record<string, string> = {}
    menuItems.forEach((item) => {
      if (!item.name.trim()) {
        menuErrors[item.id] = "Item name is required."
      }
    })
    if (Object.keys(menuErrors).length > 0) {
      nextErrors.menuItems = menuErrors
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  // Edit mode-e kono field/menu/photo change hoise kina check kori.
  function hasPackageChanges(): boolean {
    const saved = savedSnapshotRef.current
    if (!saved) return true
    if (packagePhotoFile) return true
    if (existingCoverUrl !== saved.coverUrl) return true
    if (name.trim() !== saved.name) return true
    if (category !== saved.category) return true
    if (description.trim() !== saved.description) return true
    if (String(Number(pricePerPerson)) !== saved.pricePerPerson) return true
    if (String(Number(minGuests)) !== saved.minGuests) return true
    if (additionalInfo.trim() !== saved.additionalInfo) return true
    if (menuItems.length !== saved.menuItems.length) return true
    return menuItems.some((item, index) => {
      const savedItem = saved.menuItems[index]
      if (!savedItem) return true
      return (
        Boolean(item.photoFile) ||
        item.name.trim() !== savedItem.name ||
        item.category !== savedItem.category ||
        item.shortDescription.trim() !== savedItem.shortDescription ||
        item.existingPhotoUrl !== savedItem.photoUrl
      )
    })
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
console.log('event from data', event)
    if (!validateForm()) {
      toast.error("Please fill in all required fields before saving.")
      return
    }

    // Edit-e poriborton na thakle API call na kore info toast dekhai.
    if (serviceId && !hasPackageChanges()) {
      toast.info("No changes to save. Package already up to date.")
      return
    }

    // Server JWT token na thakle photo upload kore labh nai.
    // Logout kore email/password diye abar login korle token save hobe.
    if (!getToken()) {
      toast.error(
        "Server token missing. Please log out and log in again with email and password."
      )
      return
    }

    if (!packagePhotoFile && !existingCoverUrl) return

    setIsSubmitting(true)
    try {
      const coverUrl = packagePhotoFile
        ? await uploadImageFile(packagePhotoFile)
        : (existingCoverUrl as string)

      const preparedMenuItems: PackageMenuItem[] = []
      for (const item of menuItems) {
        const photoUrl = item.photoFile
          ? await uploadImageFile(item.photoFile)
          : (item.existingPhotoUrl ?? undefined)
        preparedMenuItems.push({
          name: item.name.trim(),
          category: item.category,
          shortDescription: item.shortDescription.trim(),
          photo: photoUrl,
        })
      }

      const trimmedAdditional = additionalInfo.trim()

      const serviceData = {
        serviceName: name.trim(),
        category,
        description: description.trim(),
        pricePerPerson: Number(pricePerPerson),
        minGuests: Number(minGuests),
        imageUrl: coverUrl,
        menuItems: preparedMenuItems,
      }

      if (serviceId) {
        await updateService(serviceId, serviceData)
        toast.success("Catering package updated successfully.")
      } else {
        await createService(serviceData)
        toast.success("Catering package created successfully.")
      }
      router.push("/dashboard/manager/services")
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Could not save package. Please try again."
      toast.error(message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoadingService) {
    return (
      <div className="mx-auto w-full max-w-5xl py-16 text-center text-sm text-muted-foreground">
        Loading package...
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-8">
      {/* Header */}
      <div className="space-y-3">
        <Link
          href="/dashboard/manager/services"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#541C2C] transition-colors hover:text-[#7D2940] dark:text-[#D4B05E] dark:hover:text-[#E5C77B]"
        >
          <ArrowLeft aria-hidden="true" className="size-3.5" />
          Back to My Packages
        </Link>

        <div>
          <p className="text-xs font-semibold tracking-widest text-[#C9A24B] uppercase">
            Catalog Management
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {isEditMode ? "Edit Catering Package" : "Create Catering Package"}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {/* Card 1: Package Information */}
        <section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
          <div className="mb-5">
            <h2 className="font-serif text-xl font-semibold text-foreground">
              Package Information
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Set the core pricing in USD, guest capacity, and visual
              presentation for your catering package.
            </p>
          </div>

          <div className="space-y-5">
            {/* Row 1: Name + Category */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="package-name" className={labelClass}>
                  Package Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="package-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (errors.name) {
                      setErrors((prev) => ({ ...prev, name: undefined }))
                    }
                  }}
                  placeholder="e.g., The Royal Nawab Banquet"
                  disabled={isSubmitting}
                  className={cn(
                    inputBaseClass,
                    errors.name && "border-red-500 focus:border-red-500"
                  )}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-600">{errors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="package-category" className={labelClass}>
                  Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="package-category"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value)
                    if (errors.category) {
                      setErrors((prev) => ({ ...prev, category: undefined }))
                    }
                  }}
                  disabled={isSubmitting}
                  className={cn(
                    inputBaseClass,
                    errors.category && "border-red-500 focus:border-red-500"
                  )}
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-red-600">{errors.category}</p>
                )}
              </div>
            </div>

            {/* Row 2: Description */}
            <div>
              <label htmlFor="package-description" className={labelClass}>
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                id="package-description"
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value)
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }))
                  }
                }}
                placeholder="Describe the culinary style, service format, and what makes this package ideal..."
                disabled={isSubmitting}
                className={cn(
                  textareaBaseClass,
                  errors.description && "border-red-500 focus:border-red-500"
                )}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Row 3: Package Photo + Preview */}
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
              <div className="min-w-0 flex-1">
                <span className={labelClass}>
                  Package Photo <span className="text-red-600">*</span>
                </span>
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDraggingCover(true)
                  }}
                  onDragLeave={() => setIsDraggingCover(false)}
                  onDrop={handleCoverDrop}
                  className={cn(
                    "flex min-h-32 flex-col items-start justify-between gap-4 rounded-xl border border-dashed border-input bg-background/60 p-4 transition-colors sm:flex-row sm:items-center",
                    isDraggingCover && "border-[#C9A24B] bg-[#C9A24B]/5",
                    errors.packagePhoto && "border-red-500"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <ImagePlus aria-hidden="true" className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        Drag &amp; drop a package photo here
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        JPG, PNG, or WebP max 5MB · 16:9 or 3:2
                      </p>
                    </div>
                  </div>

                  <input
                    ref={coverInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isSubmitting}
                    onChange={(e) =>
                      handleSelectCoverFile(e.target.files?.[0] ?? null)
                    }
                    className="sr-only"
                    id="package-photo-input"
                  />
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B] hover:text-[#541C2C] sm:w-auto dark:hover:text-[#D4B05E]"
                  >
                    <Upload aria-hidden="true" className="size-3.5" />
                    Upload Photo
                  </button>
                </div>
                {errors.packagePhoto && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.packagePhoto}
                  </p>
                )}
              </div>

              <div className="w-full shrink-0 lg:w-72 xl:w-80">
                <span className={labelClass}>Photo Preview</span>
                <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
                  {packagePhotoPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={packagePhotoPreview}
                      alt="Selected package preview"
                      className="h-32 w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-32 flex-col items-center justify-center gap-1.5 px-4 text-center text-xs text-muted-foreground">
                      <ImagePlus aria-hidden="true" className="size-5" />
                      <span>No photo selected yet</span>
                    </div>
                  )}
                </div>
                {packagePhotoPreview && (
                  <div className="mt-1.5 flex items-center justify-end gap-3 text-xs font-medium">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => coverInputRef.current?.click()}
                      className="text-foreground underline-offset-2 hover:underline"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleRemoveCoverPhoto}
                      className="text-red-600 underline-offset-2 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Row 4: Price per Person + Minimum Guest Count */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="package-price" className={labelClass}>
                  Price per Person ($ USD) <span className="text-red-600">*</span>
                </label>
                <select
                  id="package-price"
                  value={pricePerPerson}
                  onChange={(e) => {
                    setPricePerPerson(e.target.value)
                    if (errors.pricePerPerson) {
                      setErrors((prev) => ({
                        ...prev,
                        pricePerPerson: undefined,
                      }))
                    }
                  }}
                  disabled={isSubmitting}
                  className={cn(
                    inputBaseClass,
                    errors.pricePerPerson &&
                      "border-red-500 focus:border-red-500"
                  )}
                >
                  <option value="">Select USD price tier</option>
                  {PRICE_TIERS.map((tier) => (
                    <option key={tier} value={tier}>
                      ${tier} / person
                    </option>
                  ))}
                </select>
                {errors.pricePerPerson && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.pricePerPerson}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="package-min-guests" className={labelClass}>
                  Minimum Guest Count <span className="text-red-600">*</span>
                </label>
                <input
                  id="package-min-guests"
                  type="number"
                  min={1}
                  step={1}
                  value={minGuests}
                  onChange={(e) => {
                    setMinGuests(e.target.value)
                    if (errors.minGuests) {
                      setErrors((prev) => ({ ...prev, minGuests: undefined }))
                    }
                  }}
                  placeholder="e.g., 100"
                  disabled={isSubmitting}
                  className={cn(
                    inputBaseClass,
                    errors.minGuests && "border-red-500 focus:border-red-500"
                  )}
                />
                {errors.minGuests && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.minGuests}
                  </p>
                )}
              </div>
            </div>

            {/* Row 5: Additional Information */}
            <div>
              <label htmlFor="package-additional" className={labelClass}>
                Additional Information
              </label>
              <textarea
                id="package-additional"
                rows={3}
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
                placeholder="Chafing dishes, uniformed service staff, setup lead time, or dietary flexibility..."
                disabled={isSubmitting}
                className={textareaBaseClass}
              />
            </div>
          </div>
        </section>

        {/* Card 2: Included Menu Items */}
        <section className="rounded-2xl border border-border bg-card p-4 shadow-xs sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="font-serif text-xl font-semibold text-foreground">
                  Included Menu Items
                </h2>
                <span className="inline-flex items-center rounded-full bg-[#C9A24B]/15 px-2.5 py-0.5 text-xs font-semibold text-[#8A6B22] dark:text-[#D4B05E]">
                  {menuItems.length}{" "}
                  {menuItems.length === 1 ? "item" : "items"}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                Add dishes included in this package directly below — no separate
                menu page needed.
              </p>
            </div>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleAddMenuItem}
              className="inline-flex h-9 w-full shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B] hover:text-[#541C2C] sm:w-auto dark:hover:text-[#D4B05E]"
            >
              <Plus aria-hidden="true" className="size-3.5" />
              Add Menu Item
            </button>
          </div>

          <div className="space-y-4">
            {menuItems.map((item, index) => {
              const itemError = errors.menuItems?.[item.id]
              const dishFileInputId = `dish-photo-${item.id}`

              return (
                <div
                  key={item.id}
                  className="space-y-4 rounded-xl border border-border bg-background/50 p-3.5 sm:p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#C9A24B]">
                      Menu Item #{index + 1}
                    </span>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => handleRemoveMenuItem(item.id)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" />
                      Remove
                    </button>
                  </div>

                  {/* Row 1: Item Name + Food Category + Dish Photo */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <div>
                      <label
                        htmlFor={`item-name-${item.id}`}
                        className={labelClass}
                      >
                        Item Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id={`item-name-${item.id}`}
                        type="text"
                        value={item.name}
                        onChange={(e) =>
                          handleUpdateMenuItem(item.id, "name", e.target.value)
                        }
                        placeholder="e.g., Herb-Crusted Roast Chicken"
                        disabled={isSubmitting}
                        className={cn(
                          inputBaseClass,
                          itemError && "border-red-500 focus:border-red-500"
                        )}
                      />
                      {itemError && (
                        <p className="mt-1 text-xs text-red-600">{itemError}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor={`item-category-${item.id}`}
                        className={labelClass}
                      >
                        Food Category
                      </label>
                      <select
                        id={`item-category-${item.id}`}
                        value={item.category}
                        onChange={(e) =>
                          handleUpdateMenuItem(
                            item.id,
                            "category",
                            e.target.value
                          )
                        }
                        disabled={isSubmitting}
                        className={inputBaseClass}
                      >
                        {FOOD_CATEGORIES.map((foodCat) => (
                          <option key={foodCat} value={foodCat}>
                            {foodCat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2 xl:col-span-1">
                      <span className={labelClass}>Dish Photo (Optional)</span>
                      <input
                        id={dishFileInputId}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        disabled={isSubmitting}
                        onChange={(e) =>
                          handleSelectDishPhoto(
                            item.id,
                            e.target.files?.[0] ?? null
                          )
                        }
                        className="sr-only"
                      />

                      {item.photoPreview ? (
                        <div className="flex min-h-11 items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
                          <div className="flex min-w-0 items-center gap-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.photoPreview}
                              alt={item.name || `Menu item ${index + 1}`}
                              className="size-7 shrink-0 rounded object-cover"
                            />
                            <span className="truncate text-xs font-medium text-foreground">
                              Photo ready
                            </span>
                          </div>
                          <div className="flex shrink-0 items-center gap-2.5 text-xs font-medium">
                            <label
                              htmlFor={dishFileInputId}
                              className="cursor-pointer text-foreground hover:underline"
                            >
                              Change
                            </label>
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => handleRemoveDishPhoto(item.id)}
                              className="text-red-600 hover:underline"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex min-h-11 flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-input bg-card px-3 py-1.5">
                          <span className="text-xs text-muted-foreground">
                            JPG/PNG/WebP max 5MB
                          </span>
                          <label
                            htmlFor={dishFileInputId}
                            className="inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-semibold text-foreground transition-colors hover:border-[#C9A24B]"
                          >
                            <Upload aria-hidden="true" className="size-3" />
                            Upload Photo
                          </label>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 2: Short Description */}
                  <div>
                    <label
                      htmlFor={`item-desc-${item.id}`}
                      className={labelClass}
                    >
                      Short Description
                    </label>
                    <input
                      id={`item-desc-${item.id}`}
                      type="text"
                      value={item.shortDescription}
                      onChange={(e) =>
                        handleUpdateMenuItem(
                          item.id,
                          "shortDescription",
                          e.target.value
                        )
                      }
                      placeholder="Brief description of ingredients or preparation..."
                      disabled={isSubmitting}
                      className={inputBaseClass}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom Action Bar */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Link
            href="/dashboard/manager/services"
            className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted sm:w-auto"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#6A2438] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-[#7D2940] dark:hover:bg-[#93324D]"
          >
            {isSubmitting
              ? "Saving Package..."
              : isEditMode
                ? "Save Changes"
                : "Create Package"}
          </button>
        </div>
      </form>
    </div>
  )
}
