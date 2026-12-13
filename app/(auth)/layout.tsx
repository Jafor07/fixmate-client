import type { ReactNode } from "react"
import Link from "next/link"
import { Wrench } from "lucide-react"
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-shell">
      <aside className="auth-visual">
        <Link className="brand" href="/">
          <span className="brand-mark">
            <Wrench size={19} />
          </span>
          fixmate.
        </Link>
        <blockquote>
          Local repair listings, approved before you book, and payment only
          after the work is done.
        </blockquote>
      </aside>
      <section className="auth-form-side">{children}</section>
    </main>
  )
}
