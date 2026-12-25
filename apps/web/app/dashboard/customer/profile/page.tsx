import type { Metadata } from "next"
import { DashboardPageHeading } from "@/components/dashboard/DashboardPageHeading"

export const metadata: Metadata = {
  title: "Profile | BANQUORA",
}

const inputClassName =
  "h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground/70 disabled:cursor-not-allowed disabled:opacity-60"

// Profile form UI. Fields are disabled until the account API is connected,
// so nobody thinks a change was saved when it was not.
export default function CustomerProfilePage() {
  return (
    <div className="space-y-6">
      <DashboardPageHeading
        eyebrow="Customer Portal"
        title="Profile"
        description="Your account details for bookings and event coordination."
      />

      <form className="max-w-2xl space-y-4 rounded-2xl border border-border bg-card p-6">
        <div>
          <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold">
            Full name
          </label>
          <input id="profile-name" type="text" autoComplete="name" disabled placeholder="Your full name" className={inputClassName} />
        </div>
        <div>
          <label htmlFor="profile-email" className="mb-1.5 block text-xs font-semibold">
            Email address
          </label>
          <input id="profile-email" type="email" autoComplete="email" disabled placeholder="you@example.com" className={inputClassName} />
        </div>
        <div>
          <label htmlFor="profile-phone" className="mb-1.5 block text-xs font-semibold">
            Phone
          </label>
          <input id="profile-phone" type="tel" autoComplete="tel" disabled placeholder="+1 (___) ___-____" className={inputClassName} />
        </div>
        <div>
          <span className="mb-1.5 block text-xs font-semibold">Profile photo</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled
            aria-label="Upload profile photo"
            className="block w-full rounded-lg border border-dashed border-border bg-background px-3.5 py-3 text-sm text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            JPG, PNG, or WebP, max 5MB. Upload opens with the account API.
          </p>
        </div>
        <button
          type="button"
          disabled
          title="Profile saving opens when the account API is connected"
          className="inline-flex h-10 cursor-not-allowed items-center rounded-lg bg-[#541C2C]/50 px-5 text-sm font-semibold text-white"
        >
          Save Changes
        </button>
        <p className="text-xs text-muted-foreground">
          Profile editing is not connected yet — nothing you type here is saved.
        </p>
      </form>
    </div>
  )
}
