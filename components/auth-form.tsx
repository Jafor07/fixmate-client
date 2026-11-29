"use client"

import { useState } from "react"
import Link from "next/link"
import { notify } from "@/components/toast-provider"

export type AuthMode = "signin" | "signup"
export type AuthFormData = {
  name?: string
  email: string
  password: string
  role?: "customer" | "technician"
}

export function AuthForm({
  mode,
  onSubmit,
}: {
  mode: AuthMode
  onSubmit: (data: AuthFormData) => Promise<void>
}) {
  const [role, setRole] = useState<"customer" | "technician">("customer")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const signup = mode === "signup"

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const errors: Record<string, string> = {}
    if (signup && name.trim().length < 2) errors.name = "Enter your name."
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      errors.email = "Enter a valid email address."
    if (!password) errors.password = "Enter your password."
    else if (signup && password.length < 6)
      errors.password = "Use at least 6 characters."
    else if (signup && !/[A-Z]/.test(password))
      errors.password = "Add at least one uppercase letter."
    else if (signup && !/[a-z]/.test(password))
      errors.password = "Add at least one lowercase letter."
    setFieldErrors(errors)
    if (Object.keys(errors).length) return

    setIsSubmitting(true)
    try {
      await onSubmit({ name: name.trim(), email: email.trim(), password, role })
    } catch (error) {
      notify((error as Error).message || "We couldn’t complete that request.", "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="auth-card">
      <p className="eyebrow">{signup ? "YOUR HOME, IN GOOD HANDS" : "WELCOME BACK"}</p>
      <h1>{signup ? "Let’s get things fixed." : "Good to see you again."}</h1>
      <p className="muted">
        {signup
          ? "Create your free FixMate account and find a trusted local technician."
          : "Sign in to keep your repair moving."}
      </p>
      <form onSubmit={submit} className="form-stack" noValidate>
        {signup && (
          <>
            <label>
              Full name
              <input name="name" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(fieldErrors.name)} />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </label>
            <fieldset className="role-select">
              <legend>I’m joining as</legend>
              <label><input type="radio" checked={role === "customer"} onChange={() => setRole("customer")} /> Customer</label>
              <label><input type="radio" checked={role === "technician"} onChange={() => setRole("technician")} /> Technician</label>
            </fieldset>
          </>
        )}
        <label>
          Email address
          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(fieldErrors.email)} />
          {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(fieldErrors.password)} placeholder="Your password" />
          {fieldErrors.password && <span className="field-error">{fieldErrors.password}</span>}
        </label>
        <button className="button button-primary button-wide" disabled={isSubmitting}>
          {isSubmitting ? "Please wait…" : signup ? "Create account" : "Sign in"}
          {!isSubmitting && <span aria-hidden="true">↗</span>}
        </button>
      </form>
      <p className="form-foot">
        {signup ? "Already have an account?" : "New to FixMate?"} {" "}
        <Link href={signup ? "/sign-in" : "/sign-up"}>{signup ? "Sign in" : "Create an account"}</Link>
      </p>
    </section>
  )
}
