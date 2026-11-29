import { StatsCard } from "@/components/dashboard/shared"
type Metric = { label: string; value: number | string }

export function DashboardMetrics({ items }: { items: Metric[] }) {
  return (
    <section
      className="dashboard-metrics"
      aria-label="Workspace overview metrics"
    >
      <div className="stat-grid">
        {items.map(({ label, value }) => <StatsCard key={label} label={label} value={value} />)}
      </div>
    </section>
  )
}
