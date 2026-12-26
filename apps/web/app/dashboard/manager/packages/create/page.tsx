import type { Metadata } from "next"
import { CreatePackageForm } from "@/components/dashboard/manager/CreatePackageForm"

export const metadata: Metadata = {
  title: "Create Catering Package | BANQUORA",
}

export default function ManagerCreatePackagePage() {
  return <CreatePackageForm />
}
