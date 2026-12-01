import { useEffect, useRef, useState, type FormEvent } from "react"
import { categories, money } from "@/lib/api"
import { ConfirmDialog, DataTable, EmptyState, PaymentBadge, StatusBadge } from "@/components/dashboard/shared"
import { ServiceImage } from "@/components/service-image"
import type { Service } from "@/components/service-card"

export type TechnicianService = Service & { approvalStatus: string; isAvailable: boolean }
export type TechnicianJob = {
  _id: string; serviceTitle: string; serviceImage: string; customerName: string
  customerPhone: string; address: string; preferredDate: string; problemDescription: string
  status: string; paymentStatus: string; basePrice: number; finalAmount: number
}
type TechnicianBooking = { status: string; paymentStatus: string }

export function TechnicianServices({ services, busy, onAvailability, onSave, onDelete }: {
  services: TechnicianService[]; busy: boolean
  onAvailability: (service: TechnicianService) => void
  onSave: (service: TechnicianService, values: Record<string, string>, image?: File) => Promise<void>
  onDelete: (service: TechnicianService) => void
}) {
  const [editing, setEditing] = useState<TechnicianService | null>(null)
  const [deleting, setDeleting] = useState<TechnicianService | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (editing && dialog.current && !dialog.current.open) dialog.current.showModal()
    else if (!editing && dialog.current?.open) dialog.current.close()
  }, [editing])
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editing) return
    const data = new FormData(event.currentTarget)
    const values = Object.fromEntries([...data.entries()].filter(([key]) => key !== "image")) as Record<string, string>
    const file = data.get("image")
    await onSave(editing, values, file instanceof File && file.size ? file : undefined)
    setEditing(null)
  }
  return (
    <>
      <section className="data-panel">
        <h2>Your listings</h2>
        <DataTable
          rows={services}
          rowKey={(service) => service._id}
          columns={[
            { key: "service", header: "Service", render: (service) => <span className="booking-service"><ServiceImage src={service.image} alt="" category={service.category} /><b>{service.title}</b></span> },
            { key: "category", header: "Category", render: (service) => service.category },
            { key: "price", header: "Starting price", render: (service) => money(service.basePrice) },
            { key: "approval", header: "Review status", render: (service) => <StatusBadge status={service.approvalStatus} /> },
            { key: "availability", header: "Availability", render: (service) => <button role="switch" aria-checked={service.isAvailable} className={`availability-switch${service.isAvailable ? " on" : ""}`} onClick={() => onAvailability(service)} disabled={busy}><span />{service.isAvailable ? "Available" : "Paused"}</button> },
            { key: "actions", header: "Actions", render: (service) => <div className="action-row"><button className="small-button" onClick={() => setEditing(service)}>Edit</button><button className="small-button danger-text" onClick={() => setDeleting(service)}>Delete</button></div> },
          ]}
          empty={<EmptyState title="No services yet" description="Add your first repair service to get started." />}
        />
      </section>
      <dialog className="edit-service-dialog" ref={dialog} onCancel={(event) => { event.preventDefault(); setEditing(null) }} onClose={() => setEditing(null)}>
        {editing && <>
          <button className="dialog-close" aria-label="Close edit service form" onClick={() => setEditing(null)}>×</button>
          <h2>Edit service</h2>
          <p className="notice">Changing service details returns this listing to pending admin review.</p>
          <form className="form-grid" onSubmit={save}>
            <label>Service title<input name="title" defaultValue={editing.title} required minLength={4} maxLength={100} /></label>
            <label>Category<select name="category" defaultValue={editing.category}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            <label>Starting price<input name="basePrice" type="number" min="1" step="0.01" defaultValue={editing.basePrice} required /></label>
            <label>Estimated duration<input name="estimatedDuration" defaultValue={editing.estimatedDuration} required /></label>
            <label>Service mode<select name="serviceMode" defaultValue={editing.serviceMode}><option>Home Visit</option><option>Shop Drop-off</option></select></label>
            <label>Service area<input name="serviceArea" defaultValue={editing.serviceArea} required /></label>
            <label className="span-2">Description<textarea name="description" defaultValue={editing.description} minLength={20} maxLength={2000} rows={4} required /></label>
            <label className="span-2">Replace photo (optional)<input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
            <div className="span-2 dialog-actions"><button type="button" className="button button-outline" onClick={() => setEditing(null)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save changes"}</button></div>
          </form>
        </>}
      </dialog>
      <ConfirmDialog open={Boolean(deleting)} title="Delete this service?" description="This removes the listing from your services. This action cannot be undone." confirmLabel="Delete service" destructive busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => { if (deleting) onDelete(deleting); setDeleting(null) }} />
    </>
  )
}

export function TechnicianRequests({ bookings, busy, onStatus }: { bookings: TechnicianJob[]; busy: boolean; onStatus: (booking: TechnicianJob, status: string, finalAmount?: number) => Promise<void> }) {
  const [filter, setFilter] = useState("All")
  const [rejectTarget, setRejectTarget] = useState<TechnicianJob | null>(null)
  const [completion, setCompletion] = useState<TechnicianJob | null>(null)
  const [finalAmount, setFinalAmount] = useState("")
  const [amountError, setAmountError] = useState("")
  const completionDialog = useRef<HTMLDialogElement>(null)
  const visible = filter === "All" ? bookings : bookings.filter((booking) => booking.status === filter)
  useEffect(() => {
    if (completion && completionDialog.current && !completionDialog.current.open) completionDialog.current.showModal()
    else if (!completion && completionDialog.current?.open) completionDialog.current.close()
  }, [completion])
  async function complete(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!completion) return
    const amount = Number(finalAmount)
    if (!(amount > 0)) { setAmountError("Enter a final amount greater than zero."); return }
    await onStatus(completion, "completed", amount)
    setCompletion(null)
  }
  return (
    <>
      <section className="data-panel">
        <div className="panel-heading-row"><h2>Repair requests</h2><label className="status-filter">Status<select className="filter-control" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option><option value="requested">Requested</option><option value="accepted">Accepted</option><option value="in-progress">In Progress</option><option value="completed">Completed</option></select></label></div>
        <DataTable rows={visible} rowKey={(booking) => booking._id} columns={[
          { key: "service", header: "Service", render: (booking) => <b>{booking.serviceTitle}</b> },
          { key: "customer", header: "Customer", render: (booking) => <>{booking.customerName}<br /><a href={`tel:${booking.customerPhone}`}>{booking.customerPhone}</a></> },
          { key: "address", header: "Address", render: (booking) => booking.address },
          { key: "date", header: "Preferred date", render: (booking) => new Date(booking.preferredDate).toLocaleDateString() },
          { key: "problem", header: "Problem description", render: (booking) => booking.problemDescription },
          { key: "status", header: "Status", render: (booking) => <StatusBadge status={booking.status} /> },
          { key: "payment", header: "Payment", render: (booking) => booking.status === "completed" ? <PaymentBadge status={booking.paymentStatus} /> : "—" },
          { key: "actions", header: "Actions", render: (booking) => <div className="action-row">{booking.status === "requested" && <><button className="small-button" disabled={busy} onClick={() => onStatus(booking, "accepted")}>Accept</button><button className="small-button danger-text" disabled={busy} onClick={() => setRejectTarget(booking)}>Reject</button></>}{booking.status === "accepted" && <button className="small-button" disabled={busy} onClick={() => onStatus(booking, "in-progress")}>Start Work</button>}{booking.status === "in-progress" && <button className="small-button" disabled={busy} onClick={() => { setFinalAmount(String(booking.basePrice)); setAmountError(""); setCompletion(booking) }}>Mark Completed</button>}</div> },
        ]} empty={<EmptyState title="No repair requests yet" description="New customer requests will appear here." />} />
      </section>
      <ConfirmDialog open={Boolean(rejectTarget)} title="Reject this request?" description="The customer will be notified that you cannot take this repair job." confirmLabel="Reject request" destructive busy={busy} onCancel={() => setRejectTarget(null)} onConfirm={() => { if (rejectTarget) onStatus(rejectTarget, "rejected"); setRejectTarget(null) }} />
      <dialog className="confirm-dialog final-amount-dialog" ref={completionDialog} onCancel={(event) => { event.preventDefault(); setCompletion(null) }} onClose={() => setCompletion(null)}>
        <h2>Complete repair</h2><p>Enter the final amount. The customer can pay once the job is marked complete.</p>
        <form onSubmit={complete} className="form-stack"><label>Final amount (USD)<input type="number" min="0.01" step="0.01" value={finalAmount} onChange={(event) => setFinalAmount(event.target.value)} required /></label>{amountError && <span className="field-error">{amountError}</span>}<div className="dialog-actions"><button type="button" className="button button-outline" onClick={() => setCompletion(null)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Mark completed"}</button></div></form>
      </dialog>
    </>
  )
}

export function TechnicianPerformance({ bookings }: { bookings: TechnicianBooking[] }) {
  const stages = ["requested", "accepted", "in-progress", "completed"]
  const labels = ["Requested", "Accepted", "In progress", "Completed"]
  return (
    <section className="data-panel">
      <h2>Service performance</h2>
      <div style={{ padding: 20 }}>
        <div className="progress-steps">
          {labels.map((label, index) => (
            <span key={label} className="progress-step performance-step">
              {index + 1}. {label}<br />
              <b>{bookings.filter((booking) => index === 3 ? booking.status === "completed" || booking.paymentStatus === "paid" : booking.status === stages[index]).length}</b>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
