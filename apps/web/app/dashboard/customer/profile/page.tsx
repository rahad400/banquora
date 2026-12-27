import type { Metadata } from "next"
import { CustomerProfileForm } from "@/components/dashboard/customer/CustomerProfileForm"

export const metadata: Metadata = {
  title: "My Profile | BANQUORA",
}

export default function CustomerProfilePage() {
  return <CustomerProfileForm />
}
