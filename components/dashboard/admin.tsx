import { money } from "@/lib/api"
import { DataTable, EmptyState, PaymentBadge, StatusBadge } from "@/components/dashboard/shared"

export type AdminPayment = { _id: string; serviceTitle: string; customerName: string; technicianName: string; amount: number; transactionId: string; paidAt: string }
export type AdminBooking = { _id: string; serviceTitle: string; customerName: string; technicianName: string; preferredDate: string; status: string; paymentStatus: string; finalAmount: number; basePrice: number }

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
  return (
    <section className="data-panel">
      <h2>Platform repair jobs</h2>
      <DataTable
        rows={bookings}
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
        empty={<EmptyState title="No bookings yet" />}
      />
    </section>
  )
}
