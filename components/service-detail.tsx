"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { api, ApiError, money } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { notify } from "@/components/toast-provider"
import { NotFoundContent } from "@/components/not-found-content"
import type { Service } from "@/components/service-card"
import { ServiceImage } from "@/components/service-image"

export function ServiceDetail({
  id,
}: {
  id: string
}) {
  const router = useRouter()
  const { data: session, isPending: sessionPending } = useSession()
  const role = (session?.user as { role?: string } | undefined)?.role
  const [service, setService] = useState<Service | null>(null)
  const [error, setError] = useState("")
  const [notFound, setNotFound] = useState(false)
  const [requesting, setRequesting] = useState(false)
  const [notice, setNotice] = useState("")
  const [requestSuccess, setRequestSuccess] = useState(false)
  const [problemLength, setProblemLength] = useState(0)
  const [busy, setBusy] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [today, setToday] = useState("")

  useEffect(() => {
    let active = true
    api<Service>(`/api/services/${id}`)
      .then((item) => active && setService(item))
      .catch((reason: Error) => {
        if (!active) return
        if (reason instanceof ApiError && reason.status === 404) setNotFound(true)
        else setError(reason.message)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [id, attempt])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setToday(new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10))
    }, 0)
    return () => window.clearTimeout(timer)
  }, [])

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!service) return
    setBusy(true)
    setNotice("")
    setRequestSuccess(false)
    const body = Object.fromEntries(new FormData(event.currentTarget))
    try {
      await api("/api/bookings", {
        method: "POST",
        body: JSON.stringify({ ...body, serviceId: service._id }),
      })
      setNotice("Your repair request is on its way.")
      setRequestSuccess(true)
      setRequesting(false)
      notify("Repair request sent. You can track it in My Bookings.")
    } catch (reason) {
      const message = (reason as Error).message
      setNotice(message)
      notify(message, "error")
    } finally {
      setBusy(false)
    }
  }

  if (notFound)
    return (
      <NotFoundContent
        title="This repair listing is unavailable."
        description="It may have been removed, paused or is waiting for review."
      />
    )
  if (error && !loading)
    return (
      <main className="content-wrap">
        <div className="empty-state">
          <h1>We couldn’t load this service</h1>
          <p>{error}</p>
          <button className="button button-primary" onClick={() => { setLoading(true); setError(""); setNotFound(false); setAttempt((value) => value + 1) }}>
            Try again
          </button>
        </div>
      </main>
    )
  if (loading || !service)
    return (
      <main className="content-wrap">
        <div className="skeleton-image" aria-label="Loading service details" />
      </main>
    )

  return (
    <>
      <div className="page-hero">
        <div className="eyebrow">{service.category} · {service.serviceMode}</div>
        <h1>{service.title}</h1>
        <p>Listed by {service.technicianName} · serving {service.serviceArea}</p>
      </div>
      <main className="content-wrap">
        <div className="detail-grid">
          <ServiceImage className="detail-image" src={service.image} alt={service.title} category={service.category} />
          <section className="detail-panel">
            <span className="eyebrow">SERVICE DETAILS</span>
            <h1>{service.title}</h1>
            <div className="detail-price">From {money(service.basePrice)}</div>
            <p>{service.description}</p>
            <p>
              <b>Estimated time:</b> {service.estimatedDuration}<br />
              <b>Service type:</b> {service.serviceMode}<br />
              <b>Area:</b> {service.serviceArea}
            </p>
            <div className="technician-card">
              {service.technician?.image ? (
                <ServiceImage className="technician-avatar" src={service.technician.image} alt={service.technicianName} category={service.category} />
              ) : (
                <span className="technician-avatar-fallback">{service.technicianName.slice(0, 1)}</span>
              )}
              <div>
                <b>{service.technician?.name || service.technicianName}</b>
                <p>{service.technician?.area || service.serviceArea} · Verified local technician</p>
                {service.technician?.bio && <p>{service.technician.bio}</p>}
              </div>
            </div>
            {sessionPending ? (
              <button className="button button-primary button-wide" disabled>Checking your account…</button>
            ) : !session?.user ? (
              <button
                className="button button-primary button-wide"
                onClick={() => router.push(`/sign-in?next=${encodeURIComponent(`/services/${id}`)}`)}
              >
                Sign in to request a repair ↗
              </button>
            ) : role !== "customer" ? (
              <div className="notice">Only customers can request a repair.</div>
            ) : !requesting ? (
              <button className="button button-primary button-wide" onClick={() => setRequesting(true)}>
                Request this repair ↗
              </button>
            ) : (
              <form className="request-form" onSubmit={submit}>
                <label>Your name<input value={session.user.name} readOnly /></label>
                <label>Email<input value={session.user.email} readOnly /></label>
                <label>Phone number<input name="customerPhone" required minLength={7} maxLength={24} placeholder="01XXXXXXXXX" /></label>
                <label>Service address<input name="address" required minLength={8} maxLength={250} placeholder="House, road, area, Dhaka" /></label>
                <label>Preferred date<input name="preferredDate" type="date" required min={today || undefined} /></label>
                <label>
                  What needs fixing?
                  <textarea
                    name="problemDescription"
                    rows={3}
                    required
                    minLength={20}
                    maxLength={1500}
                    onChange={(event) => setProblemLength(event.target.value.length)}
                    placeholder="Describe the issue, when it started and anything you have already tried."
                  />
                  <span className="character-count" aria-live="polite">{problemLength}/1500 characters (at least 20)</span>
                </label>
                <p className="notice">No payment is due now. You’ll pay securely after your repair is complete.</p>
                <button disabled={busy} className="button button-primary button-wide">
                  {busy ? "Sending request…" : "Send repair request"}
                </button>
                <button type="button" className="small-button" onClick={() => setRequesting(false)}>Cancel</button>
              </form>
            )}
            {notice && (
              <p className={requestSuccess ? "notice" : "notice error-notice"} role={requestSuccess ? "status" : "alert"}>
                {notice}{requestSuccess && <> <Link href="/dashboard/customer/bookings">View My Bookings</Link></>}
              </p>
            )}
          </section>
        </div>
      </main>
    </>
  )
}
