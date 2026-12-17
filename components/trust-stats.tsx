"use client"

import { useEffect, useState } from "react"
import { ShieldCheck, Clock3, Zap, CreditCard } from "lucide-react"

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

export default function TrustStats() {
  const [stats, setStats] = useState<{ technicians: number; approvedServices: number; completedJobs: number } | null>(null)
  useEffect(() => {
    let active = true
    fetch(`${API_URL}/api/stats`)
      .then(async (res) => {
        if (!res.ok) throw new Error("stats unavailable")
        return res.json()
      })
      .then((data) => { if (active) setStats(data) })
      .catch(() => { if (active) setStats(null) })
    return () => { active = false }
  }, [])

  const techs = stats ? String(stats.technicians) : "—"
  const approved = stats ? String(stats.approvedServices) : "—"
  const completed = stats ? String(stats.completedJobs) : "—"
  return (
    <section className="trust-stats" aria-label="FixMate service facts">
      <div><ShieldCheck /><span><b>{techs}</b><small>verified technicians</small></span></div>
      <div><Clock3 /><span><b>{approved}</b><small>approved service listings</small></span></div>
      <div><Zap /><span><b>{completed}</b><small>jobs completed</small></span></div>
      <div><CreditCard /><span><b>Pay after service</b><small>payment due only when the repair is complete</small></span></div>
    </section>
  )
}
