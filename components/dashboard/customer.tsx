import { money } from "@/lib/api"
import { DataTable, EmptyState } from "@/components/dashboard/shared"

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
