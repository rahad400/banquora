import type { SVGProps } from "react"

// Brand icons are no longer exported by lucide-react, so these are
// small inline SVGs in the same stroke style.
export type SocialIconProps = SVGProps<SVGSVGElement>

export function InstagramIcon(props: SocialIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function FacebookIcon(props: SocialIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2-.1-2 0-3.4 1.2-3.4 3.5V11H8.5v3H11v7h2.5Z" />
    </svg>
  )
}

export function LinkedinIcon(props: SocialIconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
      <path d="M6.94 8.5H4.06V20h2.88V8.5ZM5.5 7.13a1.72 1.72 0 1 0 0-3.44 1.72 1.72 0 0 0 0 3.44ZM20 13.42c0-3.04-1.62-4.46-3.79-4.46a3.28 3.28 0 0 0-2.96 1.63V8.5H10.4V20h2.88v-5.72c0-1.51.71-2.38 1.85-2.38 1.06 0 1.72.72 1.72 2.38V20H20v-6.58Z" />
    </svg>
  )
}
