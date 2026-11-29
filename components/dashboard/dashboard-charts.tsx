"use client"

import {
  Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer,
  Tooltip, XAxis, YAxis,
} from "recharts"

type Booking = { status: string; paymentStatus: string; finalAmount: number; basePrice: number; statusHistory?: { status: string; changedAt: string }[] }
type Service = { approvalStatus: string }
type User = { role: string }
type Payment = { amount: number; paidAt: string; technicianEmail?: string }

function monthlyAmounts(payments: Payment[]) {
  const months = new Map<string, number>()
  for (const payment of payments) {
    const date = new Date(payment.paidAt)
    if (!Number.isFinite(date.getTime())) continue
    const label = date.toLocaleDateString("en", { month: "short" })
    months.set(label, (months.get(label) || 0) + Number(payment.amount || 0))
  }
  return [...months].slice(-6).map(([month, amount]) => ({ month, amount }))
}

function ChartPanel({ title, data, dataKey, categoryKey = "name" }: { title: string; data: Record<string, string | number>[]; dataKey: string; categoryKey?: string }) {
  return <article className="chart-panel"><h3>{title}</h3><div className="chart-canvas"><ResponsiveContainer width="100%" height="100%"><BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9ece4" /><XAxis dataKey={categoryKey} tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} allowDecimals={false} /><Tooltip /><Bar dataKey={dataKey} fill="#4d8067" radius={[4, 4, 0, 0]} /><Legend /></BarChart></ResponsiveContainer></div></article>
}

export function DashboardCharts({ role, email, bookings, services, users, payments }: { role: string; email: string; bookings: Booking[]; services: Service[]; users: User[]; payments: Payment[] }) {
  const counts = (values: string[]) => values.map((name) => ({ name: name.replace("-", " "), count: bookings.filter((booking) => booking.status === name).length }))
  if (role === "customer") return <div className="chart-grid"><ChartPanel title="Repair requests by status" data={counts(["requested", "accepted", "in-progress", "completed", "rejected", "cancelled"])} dataKey="count" /><ChartPanel title="Payments by month" data={monthlyAmounts(payments).map(({ month, amount }) => ({ month, amount }))} dataKey="amount" categoryKey="month" /></div>
  if (role === "technician") {
    const ownPayments = payments.filter((payment) => payment.technicianEmail === email)
    const earnings = ownPayments.length ? ownPayments : bookings.filter((booking) => booking.paymentStatus === "paid").map((booking) => ({
      amount: Number(booking.finalAmount || booking.basePrice),
      paidAt: booking.statusHistory?.find((entry) => entry.status === "paid")?.changedAt || "",
    }))
    return <div className="chart-grid"><ChartPanel title="Jobs by status" data={counts(["requested", "accepted", "in-progress", "completed", "rejected"])} dataKey="count" /><ChartPanel title="Earnings by month" data={monthlyAmounts(earnings).map(({ month, amount }) => ({ month, amount }))} dataKey="amount" categoryKey="month" /></div>
  }
  const count = (values: string[], selector: (value: string) => number) => values.map((name) => ({ name, count: selector(name) }))
  const revenue = monthlyAmounts(payments).map(({ month, amount }) => ({ month, amount }))
  return <div className="chart-grid chart-grid-admin"><ChartPanel title="Users by role" data={count(["customer", "technician", "admin"], (roleName) => users.filter((user) => user.role === roleName).length)} dataKey="count" /><ChartPanel title="Services by review status" data={count(["pending", "approved", "rejected"], (status) => services.filter((service) => service.approvalStatus === status).length)} dataKey="count" /><ChartPanel title="Stripe revenue by month" data={revenue} dataKey="amount" categoryKey="month" /></div>
}
