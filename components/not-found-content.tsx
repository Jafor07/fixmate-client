"use client"

import Link from "next/link"
import { Wrench } from "lucide-react"

export function NotFoundContent({
  title = "Looks like this page needs a fix.",
  description = "We couldn’t find what you were looking for.",
}: {
  title?: string
  description?: string
}) {
  return (
    <main className="not-found">
      <span><Wrench size={42} aria-hidden="true" /></span>
      <div className="eyebrow">404 · A LOOSE SCREW IN THE ROUTE</div>
      <h1>{title}</h1>
      <p>{description}</p>
      <Link className="button button-primary" href="/services">Browse services</Link>
    </main>
  )
}
