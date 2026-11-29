"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AuthForm, type AuthFormData } from "@/components/auth-form"
import { authClient, useSession } from "@/lib/auth-client"
import { notify } from "@/components/toast-provider"
import { roleHome } from "@/lib/api"
import { safeNextPath } from "@/lib/auth-redirect"

export default function SignInPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  useEffect(() => {
    if (!session?.user) return
    const role = (session.user as { role?: string }).role
    router.replace(roleHome(role))
  }, [session, router])

  async function submit(data: AuthFormData) {
    const next = safeNextPath(new URLSearchParams(window.location.search).get("next"), window.location.origin)
    const result = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      callbackURL: next || "/",
    })
    if (result.error) throw new Error(result.error.message || "Email or password is incorrect.")
    const current = await authClient.getSession()
    const role = (current.data?.user as { role?: string } | undefined)?.role
    notify("You’re signed in. Welcome back.")
    router.replace(next || roleHome(role))
    router.refresh()
  }

  if (isPending || session?.user)
    return <div className="auth-loading" role="status">Checking your account…</div>
  return <AuthForm mode="signin" onSubmit={submit} />
}
