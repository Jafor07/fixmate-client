"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { Home, Menu, Wrench, X } from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { roleHome } from "@/lib/api"

const menus: Record<string, [string, string][]> = {
  customer: [["", "Overview"], ["bookings", "My bookings"], ["payments", "Payments"]],
  technician: [["", "Overview"], ["add-service", "Add a service"], ["my-services", "My services"], ["requests", "Repair requests"]],
  admin: [["", "Overview"], ["users", "Manage users"], ["services", "Review services"], ["bookings", "All bookings"], ["transactions", "Transactions"]],
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const user = session?.user
  const role = (user as { role?: string } | undefined)?.role || "customer"
  const items = menus[role] || menus.customer

  return (
    <div className="dashboard-layout">
      {drawerOpen && <button className="dashboard-scrim" aria-label="Close navigation" onClick={() => setDrawerOpen(false)} />}
      <aside className={`dashboard-sidebar${drawerOpen ? " open" : ""}`}>
        <Link className="dashboard-brand" href="/" onClick={() => setDrawerOpen(false)}>
          <span className="brand-mark"><Wrench size={18} /></span> fixmate<span className="brand-dot">.</span>
        </Link>
        <p className="dashboard-section-label">{role.toUpperCase()} WORKSPACE</p>
        <nav aria-label="Dashboard navigation">
          {items.map(([slug, label]) => {
            const href = slug ? `${roleHome(role)}/${slug}` : roleHome(role)
            const active = pathname === href || (slug === "" && pathname === "/dashboard")
            return <Link key={slug || "home"} className={active ? "active" : ""} href={href} onClick={() => setDrawerOpen(false)}>{label}</Link>
          })}
        </nav>
        <p className="dashboard-section-label">ACCOUNT</p>
        <Link className={pathname === "/dashboard/profile" ? "active" : ""} href="/dashboard/profile" onClick={() => setDrawerOpen(false)}>Update profile</Link>
      </aside>
      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <button className="dashboard-menu-toggle" onClick={() => setDrawerOpen((open) => !open)} aria-label={drawerOpen ? "Close navigation" : "Open navigation"}>
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="dashboard-identity">
            {user?.image ? <img src={user.image} alt="" /> : <span>{user?.name?.slice(0, 1).toUpperCase() || "F"}</span>}
            <div><b>{isPending ? "Loading account…" : user?.name || "FixMate member"}</b><small>{role}</small></div>
          </div>
          <Link className="dashboard-home-link" href="/"><Home size={16} /> Back to Home</Link>
        </header>
        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  )
}
