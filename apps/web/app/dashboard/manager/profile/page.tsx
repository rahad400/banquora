import type { Metadata } from "next"
import { ManagerBusinessProfile } from "@/components/dashboard/manager/ManagerBusinessProfile"

export const metadata: Metadata = {
  title: "Business Profile | BANQUORA",
}

export default function ManagerProfilePage() {
  return <ManagerBusinessProfile />
}
