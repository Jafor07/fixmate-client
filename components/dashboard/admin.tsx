import { useState } from "react"
import { money } from "@/lib/api"
import { ConfirmDialog, DataTable, EmptyState, PaymentBadge, StatusBadge } from "@/components/dashboard/shared"

export type AdminPayment = { _id: string; serviceTitle: string; customerName: string; technicianName: string; amount: number; transactionId: string; paidAt: string }
export type AdminBooking = { _id: string; serviceTitle: string; customerName: string; technicianName: string; preferredDate: string; status: string; paymentStatus: string; finalAmount: number; basePrice: number }
export type AdminUser = { _id: string; name: string; email: string; role: string; image?: string; area?: string; createdAt?: string }
export type AdminService = { _id: string; title: string; technicianName: string; category: string; basePrice: number; approvalStatus: string }

export function AdminServicesTable({ services, onReview }: { services: AdminService[]; onReview: (service: AdminService, status: "approved" | "rejected") => void }) {
  const [filter, setFilter] = useState("pending")
  const [rejectTarget, setRejectTarget] = useState<AdminService | null>(null)
  const ordered = [...services].sort((a, b) => (a.approvalStatus === "pending" ? -1 : 0) - (b.approvalStatus === "pending" ? -1 : 0))
  const visible = filter === "All" ? ordered : ordered.filter((service) => service.approvalStatus === filter)
  return (
    <>
      <section className="data-panel"><div className="panel-heading-row"><h2>Service listings · moderation queue</h2><label className="status-filter">Review status<select className="filter-control" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="pending">Pending first</option><option value="All">All statuses</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label></div><DataTable rows={visible} rowKey={(service) => service._id} columns={[
    { key: "service", header: "Listing", render: (service) => service.title },
    { key: "technician", header: "Technician", render: (service) => service.technicianName },
    { key: "category", header: "Category", render: (service) => service.category },
    { key: "price", header: "Starting price", render: (service) => money(service.basePrice) },
    { key: "status", header: "Status", render: (service) => <StatusBadge status={service.approvalStatus} /> },
    { key: "review", header: "Review", render: (service) => {
      const current = service.approvalStatus
      return (
        <div className="action-row">
          <button className={`small-button ${current === "approved" ? "disabled" : ""}`} disabled={current === "approved"} onClick={() => onReview(service, "approved")}>Approve</button>
          <button className={`small-button danger-text ${current === "rejected" ? "disabled" : ""}`} disabled={current === "rejected"} onClick={() => { setRejectTarget(service) }}>Reject</button>
        </div>
      )
    } },
  ]} empty={<EmptyState title="No services in this review queue" />} /></section>
      <ConfirmDialog open={Boolean(rejectTarget)} title="Reject this service?" description="This marks the listing as rejected so it will not appear for customers. The technician can revise and resubmit." confirmLabel="Reject" destructive busy={false} onCancel={() => setRejectTarget(null)} onConfirm={() => { if (!rejectTarget) return; onReview(rejectTarget, "rejected"); setRejectTarget(null) }} />
    </>
  )
}

export function AdminUsersTable({ users, adminEmail, onRoleChange }: { users: AdminUser[]; adminEmail: string; onRoleChange: (user: AdminUser, role: string) => void }) {
  return <section className="data-panel"><h2>Registered users</h2><DataTable rows={users} rowKey={(user) => user._id} columns={[
    { key: "user", header: "User", render: (user) => <span className="booking-service">{user.image ? <img src={user.image} alt="" /> : <span className="admin-avatar-fallback">{user.name.slice(0, 1)}</span>}<b>{user.name}</b></span> },
    { key: "email", header: "Email", render: (user) => user.email },
    { key: "area", header: "Area", render: (user) => user.area || "—" },
    { key: "role", header: "Role", render: (user) => <StatusBadge status={user.role} /> },
    { key: "joined", header: "Joined", render: (user) => user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—" },
    { key: "update", header: "Update role", render: (user) => <select className="filter-control" value={user.role} disabled={user.email === adminEmail} aria-label={`Role for ${user.name}`} onChange={(event) => onRoleChange(user, event.target.value)}><option>customer</option><option>technician</option><option>admin</option></select> },
  ]} empty={<EmptyState title="No users found" />} /></section>
}

export function AdminPaymentsTable({ payments }: { payments: AdminPayment[] }) {
  const revenue = payments.reduce((total, payment) => total + Number(payment.amount || 0), 0)
  return (
    <section className="data-panel">
      <h2>Stripe transactions</h2>
      <p className="admin-revenue-total">Total revenue <b>{money(revenue)}</b></p>
      <DataTable
        rows={payments}
        rowKey={(payment) => payment._id}
        columns={[
          { key: "service", header: "Service", render: (payment) => payment.serviceTitle },
          { key: "customer", header: "Customer", render: (payment) => payment.customerName },
          { key: "technician", header: "Technician", render: (payment) => payment.technicianName },
          { key: "amount", header: "Amount", render: (payment) => money(payment.amount) },
          { key: "transaction", header: "Transaction ID", render: (payment) => payment.transactionId },
          { key: "date", header: "Paid at", render: (payment) => new Date(payment.paidAt).toLocaleDateString() },
        ]}
        empty={<EmptyState title="No transactions yet" />}
      />
    </section>
  )
}

export function AdminBookingsTable({ bookings }: { bookings: AdminBooking[] }) {
  const [filter, setFilter] = useState("All")
  const visible = filter === "All" ? bookings : bookings.filter((booking) => booking.status === filter)
  return (
    <section className="data-panel">
      <div className="panel-heading-row"><h2>Platform repair jobs</h2><label className="status-filter">Status<select className="filter-control" value={filter} onChange={(event) => setFilter(event.target.value)}><option>All</option><option value="requested">Requested</option><option value="accepted">Accepted</option><option value="in-progress">In Progress</option><option value="completed">Completed</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></select></label></div>
      <DataTable
        rows={visible}
        rowKey={(booking) => booking._id}
        columns={[
          { key: "service", header: "Service", render: (booking) => booking.serviceTitle },
          { key: "customer", header: "Customer", render: (booking) => booking.customerName },
          { key: "technician", header: "Technician", render: (booking) => booking.technicianName },
          { key: "date", header: "Preferred date", render: (booking) => new Date(booking.preferredDate).toLocaleDateString() },
          { key: "status", header: "Status", render: (booking) => <StatusBadge status={booking.status} /> },
          { key: "payment", header: "Payment", render: (booking) => <PaymentBadge status={booking.paymentStatus} /> },
          { key: "amount", header: "Amount", render: (booking) => money(booking.finalAmount || booking.basePrice) },
        ]}
        empty={<EmptyState title="No bookings found" />}
      />
    </section>
  )
}
