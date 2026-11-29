"use client"

import { Toaster, toast } from "sonner"

export function notify(text: string, kind: "success" | "error" = "success") {
  if (kind === "error") toast.error(text)
  else toast.success(text)
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="top-right" closeButton richColors duration={3600} />
    </>
  )
}
