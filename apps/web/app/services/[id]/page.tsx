import { redirect } from "next/navigation"

// Old /services/[id] link -> canonical /packages/[id] details.
export default async function ServiceDetailsRedirectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  redirect(`/packages/${id}`)
}
