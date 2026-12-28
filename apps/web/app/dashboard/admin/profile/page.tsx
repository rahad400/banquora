import type { Metadata } from "next"
import { AdminProfileForm } from "@/components/dashboard/admin/AdminProfileForm"

export const metadata: Metadata = {
  title: "Admin Profile | BANQUORA",
}

// Figma frame 34: Admin Profile, real session + server profile data.
export default function AdminProfilePage() {
  return <AdminProfileForm />
}
