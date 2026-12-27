import { redirect } from "next/navigation"

// Old /services link -> canonical Assignment 10 /packages route.
export default function ServicesRedirectPage() {
  redirect("/packages")
}
