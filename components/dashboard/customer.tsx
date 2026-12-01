import { useState } from "react"
import Link from "next/link"
import { money } from "@/lib/api"
import { ConfirmDialog, DataTable, EmptyState, PaymentBadge, StatusBadge } from "@/components/dashboard/shared"
import { ServiceImage } from "@/components/service-image"

export type CustomerPayment = { _id: string; serviceTitle: string; technicianName: string; amount: number; transactionId: string; paidAt: string }

export function CustomerPaymentHistory({ payments }: { payments: CustomerPayment[] }) {
  return (
    <section className="data-panel">
      <h2>Payment history</h2>
      <DataTable
        rows={payments}
        rowKey={(payment) => payment._id}
        columns={[
          { key: "service", header: "Repair", render: (payment) => payment.serviceTitle },
          { key: "technician", header: "Technician", render: (payment) => payment.technicianName },
          { key: "amount", header: "Amount", render: (payment) => money(payment.amount) },
          { key: "transaction", header: "Transaction ID", render: (payment) => payment.transactionId },
          { key: "date", header: "Paid on", render: (payment) => new Date(payment.paidAt).toLocaleDateString() },
        ]}
        empty={<EmptyState title="No payments yet" description="Your payment receipts will appear here after a repair is complete." />}
      />
    </section>
  )
}

export type CustomerBooking = {
  _id: string; serviceTitle: string; serviceImage: string; category: string; technicianName: string
  preferredDate: string; basePrice: number; finalAmount: number; status: string
  paymentStatus: string
}

export function CustomerBookings({ bookings, busy, onCancel, onPay }: {
  bookings: CustomerBooking[]; busy: boolean; onCancel: (id: string) => void; onPay: (booking: CustomerBooking) => void
}) {
  const [cancelTarget, setCancelTarget] = useState<CustomerBooking | null>(null)
  return (
    <>
      <section className="data-panel">
        <h2>My repair requests</h2>
        <DataTable
          rows={bookings}
          rowKey={(booking) => booking._id}
          columns={[
            { key: "service", header: "Service", render: (booking) => <span className="booking-service"><ServiceImage src={booking.serviceImage} alt="" category={booking.category} /><b>{booking.serviceTitle}</b></span> },
            { key: "technician", header: "Technician", render: (booking) => booking.technicianName },
            { key: "date", header: "Preferred date", render: (booking) => new Date(booking.preferredDate).toLocaleDateString() },
            { key: "amount", header: "Base / final", render: (booking) => <>{money(booking.basePrice)} / {booking.status === "completed" ? money(booking.finalAmount) : "—"}</> },
            { key: "status", header: "Status", render: (booking) => <><StatusBadge status={booking.status} /><div className="progress-steps">{["requested", "accepted", "in-progress", "completed", "paid"].map((status) => <span className="progress-step" key={status} data-active={status === booking.status || (status === "paid" && booking.paymentStatus === "paid") || ["requested", "accepted", "in-progress", "completed"].indexOf(booking.status) > ["requested", "accepted", "in-progress", "completed"].indexOf(status) ? "true" : "false"}>{status}</span>)}</div></> },
            { key: "payment", header: "Payment", render: (booking) => <PaymentBadge status={booking.paymentStatus} /> },
            { key: "actions", header: "Actions", render: (booking) => <div className="action-row">{booking.status === "requested" && <button className="small-button" onClick={() => setCancelTarget(booking)}>Cancel</button>}{booking.status === "completed" && booking.paymentStatus === "unpaid" && <button className="small-button" onClick={() => onPay(booking)}>Pay Now</button>}</div> },
          ]}
          empty={<EmptyState title="No repair requests yet" description="Browse local services to book your first repair." action={<Link className="button button-primary" href="/services">Browse services</Link>} />}
        />
      </section>
      <ConfirmDialog open={Boolean(cancelTarget)} title="Cancel this repair request?" description="You can cancel a request only before the technician accepts it." confirmLabel="Cancel request" destructive busy={busy} onCancel={() => setCancelTarget(null)} onConfirm={() => { if (!cancelTarget) return; onCancel(cancelTarget._id); setCancelTarget(null) }} />
    </>
  )
}
