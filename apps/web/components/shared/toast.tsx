"use client"

import * as React from "react"
import { CheckCircle2, Info, X, XCircle } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

type ToastType = "success" | "error" | "info"

interface ToastItem {
  id: number
  type: ToastType
  message: string
}

interface ToastContextValue {
  success: (message: string, durationMs?: number) => void
  error: (message: string, durationMs?: number) => void
  info: (message: string, durationMs?: number) => void
}

const ToastContext = React.createContext<ToastContextValue | null>(null)

const TOAST_DURATION_MS = 4000

const TOAST_STYLES: Record<ToastType, string> = {
  success:
    "border-[#C9A24B]/50 bg-[#541C2C] text-[#FAF5ED] dark:bg-[#3B121E]",
  error:
    "border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200",
  info: "border-[#C9A24B]/50 bg-[#FAF5ED] text-[#541C2C] dark:bg-[#26151B] dark:text-[#FAF5ED]",
}

function ToastIcon({ type }: { type: ToastType }) {
  if (type === "success") {
    return (
      <CheckCircle2 aria-hidden="true" className="size-4 shrink-0 text-[#D4B05E]" />
    )
  }
  if (type === "error") {
    return <XCircle aria-hidden="true" className="size-4 shrink-0" />
  }
  return <Info aria-hidden="true" className="size-4 shrink-0 text-[#C9A24B]" />
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([])
  const nextIdRef = React.useRef(1)

  const dismiss = React.useCallback((id: number) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const show = React.useCallback(
    (type: ToastType, message: string, durationMs?: number) => {
      const id = nextIdRef.current
      nextIdRef.current += 1
      setToasts((prev) => [...prev, { id, type, message }])
      // Diagnostic error beshi khon dekhano jay durationMs diye.
      window.setTimeout(() => dismiss(id), durationMs ?? TOAST_DURATION_MS)
    },
    [dismiss]
  )

  const value = React.useMemo<ToastContextValue>(
    () => ({
      success: (message: string, durationMs?: number) =>
        show("success", message, durationMs),
      error: (message: string, durationMs?: number) =>
        show("error", message, durationMs),
      info: (message: string, durationMs?: number) =>
        show("info", message, durationMs),
    }),
    [show]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.type === "error" ? "alert" : "status"}
            className={cn(
              "pointer-events-auto flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg",
              TOAST_STYLES[toast.type]
            )}
          >
            <ToastIcon type={toast.type} />
            <p className="min-w-0 flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const context = React.useContext(ToastContext)
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider")
  }
  return context
}
