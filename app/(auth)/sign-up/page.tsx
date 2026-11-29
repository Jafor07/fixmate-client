"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { AuthForm, type AuthFormData } from "@/components/auth-form"
import { authClient, useSession } from "@/lib/auth-client"
import { notify } from "@/components/toast-provider"
import { roleHome } from "@/lib/api"

export default function SignUpPage() {
  const router = useRouter()
  const { data: session, isPending } = useSession()

  useEffect(() => {
    if (!session?.user) return
    const role = (session.user as { role?: string }).role
    router.replace(roleHome(role))
  }, [session, router])

  async function submit(data: AuthFormData) {
    const role = data.role ?? "customer"
    const result = await authClient.signUp.email({
      name: data.name || "",
      email: data.email,
      password: data.password,
      callbackURL: roleHome(role),
      role,
    })
    if (result.error) throw new Error(result.error.message || "Could not create your account.")
    const current = await authClient.getSession()
    const actualRole = (current.data?.user as { role?: string } | undefined)?.role || role
    notify("Your FixMate account is ready.")
    router.replace(roleHome(actualRole))
    router.refresh()
  }

  if (isPending || session?.user)
    return <div className="auth-loading" role="status">Checking your account…</div>
  return <AuthForm mode="signup" onSubmit={submit} />
}
