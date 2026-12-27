"use client"

import * as React from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

// Sitewide rule: search/filter/sort/tab/page URL query params-e thakbe.
// Example: /packages?search=royal&category=Wedding&sort=price-low
// Details page theke Back asle filter reset hobe na. Reset click korlei clear.
// Default value URL-e thake na, tai clean URL mane no filter.
export function useQueryFilters<T extends Record<string, string>>(defaults: T) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const defaultsRef = React.useRef(defaults)

  // Step 1: first load-e URL query theke value pori, na thakle default.
  const [values, setValues] = React.useState<T>(() => {
    const initial = { ...defaults }
    for (const key of Object.keys(defaults) as (keyof T)[]) {
      const fromUrl = searchParams.get(key as string)
      if (fromUrl !== null) initial[key] = fromUrl as T[keyof T]
    }
    return initial
  })

  // Nijer lekha query mone rakhi, jate baire theke (Back button / header
  // search) URL change hole state update hoy, kintu loop na hoy.
  const lastWrittenQuery = React.useRef<string | null>(null)

  // Step 2: baire theke URL change hole (Back/Forward) state URL moto kori.
  React.useEffect(() => {
    const currentQuery = searchParams.toString()
    if (currentQuery === lastWrittenQuery.current) return
    setValues((current) => {
      const next = { ...current }
      let changed = false
      for (const key of Object.keys(defaultsRef.current) as (keyof T)[]) {
        const fromUrl = searchParams.get(key as string) ?? defaultsRef.current[key]
        if (next[key] !== fromUrl) {
          next[key] = fromUrl as T[keyof T]
          changed = true
        }
      }
      return changed ? next : current
    })
  }, [searchParams])

  // Step 3: value change hole URL replace kori (scroll/history entry chara).
  // Onno query param (jemon header search) muche feli na.
  React.useEffect(() => {
    const params = new URLSearchParams(searchParams.toString())
    for (const key of Object.keys(defaultsRef.current) as (keyof T)[]) {
      const value = values[key]
      if (!value || value === defaultsRef.current[key]) {
        params.delete(key as string)
      } else {
        params.set(key as string, value)
      }
    }
    const nextQuery = params.toString()
    if (nextQuery !== searchParams.toString()) {
      lastWrittenQuery.current = nextQuery
      router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, {
        scroll: false,
      })
    }
  }, [values, pathname, router, searchParams])

  function setValue(key: keyof T, value: string) {
    setValues((current) =>
      current[key] === value ? current : { ...current, [key]: value },
    )
  }

  // Shudhu Reset/Clear click korlei sob filter default-e fire jay.
  function resetFilters() {
    setValues({ ...defaultsRef.current })
  }

  return { values, setValue, resetFilters }
}
