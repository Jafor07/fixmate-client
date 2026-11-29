"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { api, money, roleHome } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { notify } from "@/components/toast-provider"

type VerifiedPayment = { success: boolean; amount: number; transactionId: string; serviceTitle: string }

export function PaymentResult({ sessionId, cancelled = false }: { sessionId?: string; cancelled?: boolean }) {
  const router = useRouter()
  const { data: session, isPending } = useSession()
  const [receipt, setReceipt] = useState<VerifiedPayment | null>(null)
  const [error, setError] = useState("")
  const [checking, setChecking] = useState(!cancelled)
  const next = sessionId ? `/payment/success?session_id=${encodeURIComponent(sessionId)}` : "/payment/success"

  useEffect(() => {
    if (cancelled || isPending) return
    if (!session?.user) {
      router.replace(`/sign-in?next=${encodeURIComponent(next)}`)
      return
    }
    const role = (session.user as { role?: string }).role
    if (role !== "customer") {
      router.replace(roleHome(role))
      return
    }
    if (!sessionId) {
      return
    }
    let active = true
    api<VerifiedPayment>("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((result) => {
        if (!active) return
        setReceipt(result)
        notify("Payment verified. Thank you.")
      })
      .catch((reason: Error) => {
        if (!active) return
        setError(reason.message)
        notify(reason.message, "error")
      })
      .finally(() => active && setChecking(false))
    return () => { active = false }
  }, [cancelled, isPending, session, sessionId, next, router])

  if (cancelled)
    return (
      <main className="payment-result">
        <span className="payment-result-mark">↩</span>
        <p className="eyebrow">CHECKOUT CANCELLED</p>
        <h1>No worries.</h1>
        <p>Your repair is still complete. No payment was taken, and nothing changed in your booking. You can try again from My Bookings.</p>
        <Link className="button button-primary" href="/dashboard/customer/bookings">Try Again</Link>
      </main>
    )

  if (isPending || checking)
    return <main className="payment-result" aria-live="polite"><div className="skeleton-image" /><p className="eyebrow">VERIFYING PAYMENT</p><h1>Confirming your payment securely…</h1><p>We’re checking the Stripe payment and updating your repair receipt.</p></main>

  const missingSession = !sessionId && !isPending && Boolean(session?.user)
  if (error || missingSession || !receipt)
    return (
      <main className="payment-result">
        <span className="payment-result-mark payment-error-mark">!</span>
        <p className="eyebrow">PAYMENT CHECK</p>
        <h1>We couldn’t confirm that yet.</h1>
        <p>{error || (missingSession ? "The payment session is missing. Open your bookings to try again." : "No payment receipt was returned.")}</p>
        <Link className="button button-primary" href="/dashboard/customer/bookings">Back to My Bookings</Link>
      </main>
    )

  return (
    <main className="payment-result">
      <span className="payment-result-mark">✓</span>
      <p className="eyebrow">PAYMENT COMPLETE</p>
      <h1>That’s all sorted.</h1>
      <section className="receipt-card" aria-label="Payment receipt">
        <div><span>Service</span><b>{receipt.serviceTitle}</b></div>
        <div><span>Amount</span><b>{money(receipt.amount)}</b></div>
        <div><span>Transaction ID</span><b className="transaction-id">{receipt.transactionId || "—"}</b></div>
      </section>
      <Link className="button button-primary" href="/dashboard/customer/bookings">Back to My Bookings</Link>
    </main>
  )
}
