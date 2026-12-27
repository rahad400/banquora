import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"

export const metadata: Metadata = {
  title: "Business Profile | BANQUORA",
}

// Form UI ready, saving is disabled until the profile API is connected
// (GET/PATCH /api/users/profile, see dosc/API_CONNECTION.md).
export default function ManagerProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Partner Portal"
        title="Business Profile"
        description="Your catering business details customers see on your packages."
      />
      <form className="max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Business name</span>
            <input
              type="text"
              placeholder="Your catering house"
              disabled
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Owner name</span>
            <input
              type="text"
              placeholder="Your name"
              disabled
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Email</span>
            <input
              type="email"
              placeholder="you@example.com"
              disabled
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Phone</span>
            <input
              type="tel"
              placeholder="+1 ..."
              disabled
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">City</span>
            <input
              type="text"
              placeholder="City"
              disabled
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-foreground">Country</span>
            <input
              type="text"
              placeholder="Country"
              disabled
              className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm disabled:opacity-60"
            />
          </label>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-foreground">
            Photo
          </span>
          <input
            type="file"
            accept="image/*"
            disabled
            className="w-full rounded-lg border border-dashed border-input bg-background px-3.5 py-3 text-sm disabled:opacity-60"
          />
        </label>
        <button
          type="submit"
          disabled
          className="h-11 rounded-lg bg-[#541C2C] px-6 text-sm font-semibold text-white disabled:opacity-50 dark:bg-[#7D2940]"
        >
          Save Changes
        </button>
        <p className="text-xs text-muted-foreground">Saving will work after the server profile API is connected. Photo is an upload field, never a photo URL.</p>
      </form>
    </div>
  )
}
