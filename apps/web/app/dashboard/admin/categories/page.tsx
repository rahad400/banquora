import type { Metadata } from "next"
import { AdminCategoriesView } from "@/components/dashboard/admin/AdminCategoriesView"

export const metadata: Metadata = {
  title: "Categories | BANQUORA",
}

// Figma frame 31: Catering Category Management.
export default function AdminCategoriesPage() {
  return <AdminCategoriesView />
}
