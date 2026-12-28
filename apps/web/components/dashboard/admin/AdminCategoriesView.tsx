"use client"

// Catering Category Management — Figma frame 31 onujayi.
// Step 1: category list + prottek category-te real package count
// Step 2: Add/Edit dialog (photo upload field, URL input na)
// Step 3: Delete confirm dialog, toast shoho

import * as React from "react"
import {
  Award,
  Pencil,
  Plus,
  Tags,
  Trash2,
  Upload,
  UtensilsCrossed,
  Wallet,
} from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog"

import type { Category, CateringService } from "@/lib/api-types"
import { getAdminServices } from "@/lib/services/admin-api"
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from "@/lib/services/categories-api"
import { useToast } from "@/components/shared/toast"
import {
  AdminDialog,
  AdminError,
  AdminHeading,
  AdminKpiCard,
  AdminLoading,
  RowButton,
  adminInputClass,
  formatMoney,
} from "./AdminShared"

interface CategoryRow {
  category: Category
  packageCount: number
  coverImage: string
  startingRate: number | null
}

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

export function AdminCategoriesView() {
  const toast = useToast()
  const [rows, setRows] = React.useState<CategoryRow[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [reloadKey, setReloadKey] = React.useState(0)

  // Add/Edit form state
  const [editing, setEditing] = React.useState<Category | null>(null)
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [formName, setFormName] = React.useState("")
  const [formDescription, setFormDescription] = React.useState("")
  const [formPhotoFile, setFormPhotoFile] = React.useState<File | null>(null)
  const [formPhotoPreview, setFormPhotoPreview] = React.useState("")
  const [isSaving, setIsSaving] = React.useState(false)
  const [deleteTarget, setDeleteTarget] = React.useState<CategoryRow | null>(
    null
  )
  const [isDeleting, setIsDeleting] = React.useState(false)

  React.useEffect(() => {
    let isCancelled = false
    Promise.all([getCategories(), getAdminServices()])
      .then(([categories, services]) => {
        if (isCancelled) return
        const categoryRows = categories.map((category) => {
          const ownServices = services.filter(
            (service: CateringService) =>
              service.category.toLowerCase() === category.name.toLowerCase()
          )
          return {
            category,
            packageCount: ownServices.length,
            coverImage:
              category.imageUrl ||
              ownServices.find((service) => service.imageUrl)?.imageUrl ||
              "",
            startingRate:
              ownServices.length > 0
                ? Math.min(
                    ...ownServices.map((service) => service.pricePerPerson)
                  )
                : null,
          }
        })
        setRows(categoryRows)
        setLoadError(null)
      })
      .catch((error: unknown) => {
        if (isCancelled) return
        setLoadError(
          error instanceof Error ? error.message : "Category list load hoy nai."
        )
      })
    return () => {
      isCancelled = true
    }
  }, [reloadKey])

  function openAddForm() {
    setEditing(null)
    setFormName("")
    setFormDescription("")
    setFormPhotoFile(null)
    setFormPhotoPreview("")
    setIsFormOpen(true)
  }

  function openEditForm(row: CategoryRow) {
    setEditing(row.category)
    setFormName(row.category.name)
    setFormDescription(row.category.description ?? "")
    setFormPhotoFile(null)
    setFormPhotoPreview(row.category.imageUrl ?? "")
    setIsFormOpen(true)
  }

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
    setFormPhotoFile(file)
    setFormPhotoPreview(URL.createObjectURL(file))
  }

  async function handleSave(event: React.FormEvent) {
    event.preventDefault()
    if (formName.trim() === "") {
      toast.error("Please enter a category name.")
      return
    }
    // Edit-e kichu na bodlale API call na kore info toast
    if (
      editing &&
      !formPhotoFile &&
      formName.trim() === editing.name &&
      formDescription.trim() === (editing.description ?? "")
    ) {
      toast.info("No changes to save. Category already up to date.")
      setIsFormOpen(false)
      return
    }

    setIsSaving(true)
    try {
      const imageUrl = formPhotoFile
        ? await uploadImageFile(formPhotoFile)
        : editing?.imageUrl
      if (editing) {
        await updateCategory(editing._id, {
          name: formName.trim(),
          description: formDescription.trim(),
          imageUrl,
        })
        toast.success(`"${formName.trim()}" category updated.`)
      } else {
        await createCategory({
          name: formName.trim(),
          description: formDescription.trim(),
          imageUrl,
        })
        toast.success(`"${formName.trim()}" category added.`)
      }
      setIsFormOpen(false)
      setReloadKey((key) => key + 1)
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Category save hoy nai."
      )
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setIsDeleting(true)
    try {
      await deleteCategory(deleteTarget.category._id)
      toast.success(`"${deleteTarget.category.name}" category deleted.`)
      setDeleteTarget(null)
      setReloadKey((key) => key + 1)
    } catch (error: unknown) {
      toast.error(
        error instanceof Error ? error.message : "Category delete hoy nai."
      )
    } finally {
      setIsDeleting(false)
    }
  }

  if (loadError) {
    return (
      <AdminError
        message={loadError}
        onRetry={() => {
          setLoadError(null)
          setReloadKey((key) => key + 1)
        }}
      />
    )
  }
  if (!rows) return <AdminLoading />

  const assignedPackages = rows.reduce((sum, row) => sum + row.packageCount, 0)
  const topCategory = [...rows].sort(
    (first, second) => second.packageCount - first.packageCount
  )[0]
  const rates = rows
    .map((row) => row.startingRate)
    .filter((rate): rate is number => rate !== null)
  const avgStartingRate =
    rates.length > 0
      ? rates.reduce((sum, rate) => sum + rate, 0) / rates.length
      : 0

  return (
    <div className="space-y-6">
      <AdminHeading
        eyebrow="Taxonomy & Discovery"
        title="Catering Category Management"
        description="Curate event categories, cover imagery, and package groupings displayed across BANQUORA."
        right={
          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center gap-2 rounded-xl bg-[#541C2C] px-5 py-3 text-sm font-semibold text-[#FAF5ED] transition hover:bg-[#6B2438]"
          >
            <Plus className="size-4" />
            Add Category
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <AdminKpiCard
          label="Total Categories"
          value={String(rows.length)}
          icon={Tags}
        />
        <AdminKpiCard
          label="Assigned Packages"
          value={String(assignedPackages)}
          icon={UtensilsCrossed}
          tone="rose"
        />
        <AdminKpiCard
          label="Top Category"
          value={topCategory?.category.name ?? "—"}
          icon={Award}
        />
        <AdminKpiCard
          label="Avg Starting Rate"
          value={formatMoney(avgStartingRate)}
          icon={Wallet}
        />
      </div>

      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#E5D8C8] bg-card px-5 py-14 text-center dark:border-border">
          <p className="font-serif text-lg font-semibold">No categories yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
            Add the first catering category, like Wedding or Corporate, and
            manager packages can be grouped under it.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((row) => (
            <article
              key={row.category._id}
              className="overflow-hidden rounded-2xl border border-[#E5D8C8] bg-card dark:border-border"
            >
              <div className="relative aspect-[16/9] bg-[#F3EBDD] dark:bg-white/5">
                {row.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={row.coverImage}
                    alt={row.category.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-[#541C2C] dark:text-[#E5C77B]">
                    <Tags className="size-10" />
                  </span>
                )}
                <span className="absolute top-3 right-3 rounded-full bg-[#35121E]/90 px-3 py-1 text-[11px] font-bold text-[#E5C77B]">
                  {row.packageCount} packages
                </span>
              </div>
              <div className="p-5">
                <h2 className="font-serif text-xl font-bold">
                  {row.category.name}
                </h2>
                <p className="mt-1 line-clamp-3 min-h-10 text-sm text-muted-foreground">
                  {row.category.description ||
                    `Catering packages for ${row.category.name.toLowerCase()} events across BANQUORA.`}
                </p>
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#EFE6D8] pt-4 dark:border-border">
                  <RowButton onClick={() => openEditForm(row)}>
                    <Pencil className="size-3.5" /> Edit
                  </RowButton>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(row)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {isFormOpen ? (
        <AdminDialog
          title={editing ? "Edit Category" : "Add Category"}
          subtitle="Cover photo upload kore dao, URL lagbe na."
          onClose={() => setIsFormOpen(false)}
        >
          <form onSubmit={handleSave} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Category Name
              </span>
              <input
                value={formName}
                onChange={(event) => setFormName(event.target.value)}
                placeholder="e.g. Wedding"
                className={adminInputClass}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">
                Description
              </span>
              <textarea
                value={formDescription}
                onChange={(event) => setFormDescription(event.target.value)}
                placeholder="Short description for this category..."
                rows={3}
                className={`${adminInputClass} h-auto py-3`}
              />
            </label>
            <div>
              <span className="mb-1.5 block text-sm font-medium">
                Cover Photo
              </span>
              <label className="flex cursor-pointer items-center gap-4 rounded-xl border border-dashed border-[#E5D8C8] bg-[#FAF5ED] p-4 dark:border-border dark:bg-white/5">
                {formPhotoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={formPhotoPreview}
                    alt="Category cover preview"
                    className="h-14 w-20 shrink-0 rounded-lg object-cover"
                  />
                ) : (
                  <span className="flex h-14 w-20 shrink-0 items-center justify-center rounded-lg bg-card text-[#541C2C] dark:text-[#E5C77B]">
                    <Upload className="size-5" />
                  </span>
                )}
                <span className="text-sm text-muted-foreground">
                  Drag &amp; drop an image or browse · JPG, PNG, or WebP max 5MB
                </span>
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
            <div className="flex justify-end gap-2 pt-2">
              <RowButton onClick={() => setIsFormOpen(false)}>Cancel</RowButton>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-[#541C2C] px-5 py-2.5 text-sm font-semibold text-[#FAF5ED] disabled:opacity-50"
              >
                {isSaving
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Add Category"}
              </button>
            </div>
          </form>
        </AdminDialog>
      ) : null}

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete this category?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{deleteTarget?.category.name}&rdquo; category delete hoye
              jabe. Ei category-r {deleteTarget?.packageCount ?? 0} ta package
              delete hobe na, shudhu category grouping chole jabe.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={isDeleting}
              onClick={(event) => {
                event.preventDefault()
                handleDelete()
              }}
            >
              {isDeleting ? "Deleting..." : "Delete Category"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
