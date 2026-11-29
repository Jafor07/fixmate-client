"use client"

import { useEffect, useRef, type ReactNode } from "react"
import { Check, CircleAlert, CircleCheck, CircleHelp, X } from "lucide-react"

export function StatsCard({ label, value, detail }: { label: string; value: ReactNode; detail?: string }) {
  return <article className="stat-card"><span>{label}</span><b>{value}</b>{detail && <small>{detail}</small>}</article>
}

const statusLabels: Record<string, string> = {
  requested: "Requested", accepted: "Accepted", "in-progress": "In Progress",
  completed: "Completed", rejected: "Rejected", cancelled: "Cancelled",
  pending: "Pending", approved: "Approved", paid: "Paid", unpaid: "Unpaid",
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={`status-badge status-${status}`}>{statusLabels[status] || status}</span>
}

export function PaymentBadge({ status }: { status: "paid" | "unpaid" | string }) {
  return <span className={`payment-badge payment-${status}`}>{status === "paid" ? <Check size={12} /> : <CircleAlert size={12} />}{statusLabels[status] || status}</span>
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return <div className="empty-state"><CircleHelp size={28} aria-hidden="true" /><h3>{title}</h3>{description && <p>{description}</p>}{action}</div>
}

export type DataColumn<Row> = { key: string; header: string; render: (row: Row) => ReactNode }

export function DataTable<Row>({ columns, rows, rowKey, empty }: { columns: DataColumn<Row>[]; rows: Row[]; rowKey: (row: Row) => string; empty?: ReactNode }) {
  if (!rows.length) return <>{empty || <EmptyState title="No records yet" />}</>
  return (
    <>
      <div className="responsive-data-table"><table className="data-table"><thead><tr>{columns.map((column) => <th key={column.key}>{column.header}</th>)}</tr></thead><tbody>{rows.map((row) => <tr key={rowKey(row)}>{columns.map((column) => <td key={column.key}>{column.render(row)}</td>)}</tr>)}</tbody></table></div>
      <div className="responsive-data-cards">{rows.map((row) => <article className="responsive-data-card" key={rowKey(row)}>{columns.map((column) => <div key={column.key}><span>{column.header}</span><strong>{column.render(row)}</strong></div>)}</article>)}</div>
    </>
  )
}

export function ConfirmDialog({ open, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", destructive = false, busy = false, onCancel, onConfirm }: { open: boolean; title: string; description: string; confirmLabel?: string; cancelLabel?: string; destructive?: boolean; busy?: boolean; onCancel: () => void; onConfirm: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])
  return (
    <dialog className="confirm-dialog" ref={ref} onCancel={(event) => { event.preventDefault(); onCancel() }} onClose={onCancel}>
      <button className="dialog-close" aria-label="Close dialog" onClick={onCancel}><X size={18} /></button>
      <span className={destructive ? "dialog-icon danger" : "dialog-icon"}>{destructive ? <CircleAlert /> : <CircleCheck />}</span>
      <h2>{title}</h2><p>{description}</p>
      <div className="dialog-actions"><button className="button button-outline" onClick={onCancel} disabled={busy}>{cancelLabel}</button><button className={`button ${destructive ? "button-danger" : "button-primary"}`} onClick={onConfirm} disabled={busy}>{busy ? "Please wait…" : confirmLabel}</button></div>
    </dialog>
  )
}
