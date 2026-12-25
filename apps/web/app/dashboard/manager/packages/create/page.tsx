import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"

export const metadata: Metadata = {
  title: "Create Package | BANQUORA",
}

// Create-package form UI. Submit stays disabled until the server
// POST /api/packages endpoint is ready (see dosc/API_CONNECTION.md).
// Price is per person in USD, total = price x guests.
const PRICE_TIERS = [12, 20, 32, 45]
const CATEGORIES = ["Wedding", "Corporate", "Family", "Birthday", "Garden"]

const inputClass =
  "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
const labelClass = "mb-1.5 block text-sm font-medium text-foreground"

export default function ManagerCreatePackagePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Create Package"
        description="Add a catering package with a fixed USD price per person. Customers pay after the event."
      />

      <form className="max-w-3xl space-y-4 rounded-2xl border border-border bg-card p-6">
        <label className="block">
          <span className={labelClass}>Package name</span>
          <input type="text" placeholder="Royal Wedding Banquet" disabled className={inputClass} />
        </label>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Category</span>
            <select disabled className={inputClass} defaultValue={CATEGORIES[0]}>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Price per person (USD)</span>
            <select disabled className={inputClass} defaultValue={20}>
              {PRICE_TIERS.map((price) => (
                <option key={price} value={price}>
                  ${price} / person
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className={labelClass}>Minimum guests</span>
            <input type="number" min={1} placeholder="50" disabled className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Maximum guests</span>
            <input type="number" min={1} placeholder="500" disabled className={inputClass} />
          </label>
        </div>

        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea
            rows={4}
            placeholder="What is included, menu highlights, service style..."
            disabled
            className="w-full rounded-lg border border-input bg-background px-3.5 py-3 text-sm disabled:opacity-60"
          />
        </label>

        <label className="block">
          <span className={labelClass}>Package photo</span>
          <input
            type="file"
            accept="image/*"
            disabled
            className="w-full rounded-lg border border-dashed border-input bg-background px-3.5 py-3 text-sm disabled:opacity-60"
          />
          <span className="mt-1 block text-xs text-muted-foreground">
            Upload a photo file. Photo URL is not accepted.
          </span>
        </label>

        <button
          type="submit"
          disabled
          className="h-11 rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white disabled:opacity-50 dark:bg-[#7D2940]"
        >
          Publish Package
        </button>
        <p className="text-xs text-muted-foreground">
          Publishing will work after the server packages API is connected.
        </p>
      </form>
    </div>
  )
}
