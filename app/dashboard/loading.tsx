export default function DashboardLoading() {
  return (
    <main className="dashboard-main" aria-label="Loading dashboard">
      <p className="eyebrow">FIXMATE WORKSPACE</p>
      <div className="skeleton-line" />
      <div className="skeleton-line short" />
      <div className="stat-grid">
        {Array.from({ length: 4 }, (_, index) => <div className="stat-card" key={index}><div className="skeleton-line" /><div className="skeleton-line short" /></div>)}
      </div>
    </main>
  )
}
