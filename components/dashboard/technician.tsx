type TechnicianBooking = { status: string; paymentStatus: string }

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
