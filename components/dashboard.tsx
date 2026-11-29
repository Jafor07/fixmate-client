"use client"
import { useEffect, useMemo, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { api, categories, roleHome } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import type { Service } from "@/components/service-card"
import { DashboardMetrics } from "@/components/dashboard-metrics"
import { uploadServiceImage } from "@/lib/upload-image"
import { notify } from "@/components/toast-provider"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { ProfileDashboard } from "@/components/dashboard/profile"
import { TechnicianPerformance, TechnicianRequests, TechnicianServices } from "@/components/dashboard/technician"
import { CustomerBookings, CustomerPaymentHistory } from "@/components/dashboard/customer"
import { AdminBookingsTable, AdminPaymentsTable, AdminServicesTable, AdminUsersTable } from "@/components/dashboard/admin"

type Booking = {
  _id: string
  serviceTitle: string
  serviceImage: string
  category: string
  basePrice: number
  finalAmount: number
  technicianName: string
  technicianEmail: string
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  preferredDate: string
  problemDescription: string
  status: string
  paymentStatus: string
  statusHistory?: { status: string; changedAt: string }[]
}
type User = {
  _id: string
  name: string
  email: string
  role: string
  area?: string
  image?: string
  createdAt?: string
}
type Payment = {
  _id: string
  bookingId: string
  serviceTitle: string
  customerName: string
  customerEmail: string
  technicianName: string
  amount: number
  transactionId: string
  paidAt: string
}
type ManagedService = Service & { approvalStatus: string; isAvailable: boolean }
const titles: Record<string, string> = {
  customer: "Your repair desk",
  technician: "Technician workspace",
  admin: "Platform overview",
}
const labels: Record<string, string> = {
  home: "Overview",
  bookings: "My bookings",
  payments: "Payment history",
  "add-service": "Add a service",
  "my-services": "My services",
  requests: "Repair requests",
  users: "Manage users",
  services: "Review services",
  transactions: "Transactions",
  profile: "Update profile",
}
export function Dashboard() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending, refetch } = useSession()
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [services, setServices] = useState<ManagedService[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [payments, setPayments] = useState<Payment[]>([])
  const parts = pathname.split("/").filter(Boolean)
  const currentRole =
    (session?.user as { role?: string } | undefined)?.role || "customer"
  const role = parts[1] === "profile" ? currentRole : parts[1] || ""
  const page = parts[1] === "profile" ? "profile" : parts[2] || "home"
  const endpoint =
    role === "customer"
      ? "/api/bookings/my"
      : role === "technician"
        ? "/api/bookings/technician"
        : "/api/admin/bookings"
  const needsData = useMemo(
    () => async () => {
      const tasks: Promise<unknown>[] = [
        api<Booking[]>(endpoint).then(setBookings),
      ]
      if (role === "technician")
        tasks.push(
          api<ManagedService[]>("/api/services/mine").then(setServices)
        )
      if (role === "admin")
        tasks.push(
          api<User[]>("/api/admin/users").then(setUsers),
          api<ManagedService[]>("/api/admin/services").then(setServices),
          api<Payment[]>("/api/admin/payments").then(setPayments)
        )
      if (role === "customer" && (page === "payments" || page === "home"))
        tasks.push(api<Payment[]>("/api/payments/my").then(setPayments))
      await Promise.all(tasks)
    },
    [endpoint, page, role]
  )
  useEffect(() => {
    if (isPending) return
    if (!session?.user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`)
      return
    }
    if (pathname !== "/dashboard/profile" && role !== currentRole) {
      router.replace(roleHome(currentRole))
      return
    }
    needsData()
      .catch((e: Error) => notify(e.message, "error"))
      .finally(() => setLoading(false))
  }, [session, isPending, currentRole, pathname, role, router, needsData])
  const user = session?.user
  async function refresh() {
    try {
      await needsData()
    } catch (e) {
      notify((e as Error).message, "error")
    }
  }
  async function run(action: () => Promise<unknown>, success: string) {
    setBusy(true)
    try {
      await action()
      await refresh()
      notify(success)
    } catch (e) {
      notify((e as Error).message, "error")
    } finally {
      setBusy(false)
    }
  }
  async function updateStatus(item: Pick<Booking, "_id">, status: string, finalAmount?: number) {
    if (status === "completed" && !(Number(finalAmount) > 0)) {
      notify("Final amount must be greater than zero.", "error")
      return
    }
    await run(
      () =>
        api(`/api/bookings/${item._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status, ...(status === "completed" ? { finalAmount } : {}) }),
        }),
      `Request updated to ${status}.`
    )
  }
  async function pay(item: Pick<Booking, "_id">) {
    await run(async () => {
      const { url } = await api<{ url: string }>(
        "/api/payments/create-checkout-session",
        { method: "POST", body: JSON.stringify({ bookingId: item._id }) }
      )
      window.location.assign(url)
    }, "Opening secure checkoutâ€¦")
  }
  if (isPending || !user || loading)
    return (
      <div className="dashboard-main">
        <p>Loading your FixMate workspaceâ€¦</p>
      </div>
    )
  const userName = user.name || "FixMate member"
  async function addService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    try {
      const form = event.currentTarget
      const values = new FormData(form)
      const image = await uploadServiceImage(values.get("image") as File)
      const body = Object.fromEntries(
        [...values.entries()].filter(([key]) => key !== "image")
      )
      await api("/api/services", {
        method: "POST",
        body: JSON.stringify({
          ...body,
          image,
          basePrice: Number(body.basePrice),
        }),
      })
      form.reset()
      await refresh()
      notify(
        "Service submitted. Itâ€™ll appear in search after admin approval."
      )
    } catch (e) {
      notify((e as Error).message, "error")
    } finally {
      setBusy(false)
    }
  }
  async function saveService(item: ManagedService, values: Record<string, string>, image?: File) {
    await run(async () => {
      const photo = image ? await uploadServiceImage(image) : item.image
      await api(`/api/services/${item._id}`, {
        method: "PATCH",
        body: JSON.stringify({ ...values, basePrice: Number(values.basePrice), image: photo }),
      })
    }, "Service updated and sent for admin review.")
  }
  function changeAvailability(item: ManagedService) {
    void run(() => api(`/api/services/${item._id}`, {
      method: "PATCH",
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    }), "Availability updated.")
  }
  function deleteService(item: ManagedService) {
    void run(() => api(`/api/services/${item._id}`, { method: "DELETE" }), "Service deleted.")
  }
  function reviewService(item: Pick<ManagedService, "_id">, approvalStatus: "approved" | "rejected") {
    void run(() => api(`/api/admin/services/${item._id}/approval`, {
      method: "PATCH", body: JSON.stringify({ approvalStatus }),
    }), `Service ${approvalStatus}.`)
  }
  function changeUserRole(item: User, nextRole: string) {
    void run(() => api(`/api/admin/users/${item._id}/role`, {
      method: "PATCH", body: JSON.stringify({ role: nextRole }),
    }), "User role updated.")
  }
  async function updateProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const image = values.image
    delete values.image
    await run(
      async () => {
        const photo = image instanceof File && image.size ? await uploadServiceImage(image) : undefined
        await api("/api/users/profile", {
          method: "PATCH",
          body: JSON.stringify({ ...values, ...(photo ? { image: photo } : {}) }),
        })
        await refetch()
      },
      "Your profile has been updated."
    )
  }
  const profile = user as typeof user & {
    phone?: string
    area?: string
    bio?: string
  }
  const metrics =
    role === "customer"
      ? [
          { label: "Total requests", value: bookings.length },
          {
            label: "Active jobs",
            value: bookings.filter((b) =>
              ["requested", "accepted", "in-progress"].includes(b.status)
            ).length,
          },
          {
            label: "Completed",
            value: bookings.filter((b) => b.status === "completed").length,
          },
        ]
      : role === "technician"
        ? [
            { label: "My services", value: services.length },
            {
              label: "Approved listings",
              value: services.filter((s) => s.approvalStatus === "approved")
                .length,
            },
            {
              label: "Pending requests",
              value: bookings.filter((b) => b.status === "requested").length,
            },
          ]
        : [
            { label: "Total users", value: users.length },
            { label: "Technicians", value: users.filter((item) => item.role === "technician").length },
            { label: "Pending services", value: services.filter((item) => item.approvalStatus === "pending").length },
          ]
  return (
    <div className="dashboard-shell">
      <main className="dashboard-main">
        <p className="eyebrow">{role.toUpperCase()} WORKSPACE</p>
        <h1>
          {page === "profile"
            ? "Update your profile"
            : page === "home"
              ? titles[role]
              : labels[page] || "Dashboard"}
        </h1>
        <p className="muted">
          Welcome back, {userName}. Hereâ€™s whatâ€™s happening today.
        </p>
        {page === "profile" ? <ProfileDashboard user={profile} role={role} busy={busy} onSave={updateProfile} /> : null}
        {page === "add-service" && role === "technician" ? (
          <section className="data-panel">
            <h2>Tell customers what you can help with</h2>
            <form
              className="form-grid"
              style={{ padding: 20 }}
              onSubmit={addService}
            >
              <label>Technician name<input value={user.name} readOnly /></label>
              <label>Technician email<input value={user.email} readOnly /></label>
              <label>
                Service title
                <input
                  name="title"
                  required
                  minLength={4}
                  placeholder="e.g. Split AC servicing & cleaning"
                />
              </label>
              <label>
                Category
                <select name="category" required>
                  {categories.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label>
                Starting price (USD)
                <input
                  name="basePrice"
                  type="number"
                  min="1"
                  step="0.01"
                  required
                />
              </label>
              <label>
                Estimated duration
                <input
                  name="estimatedDuration"
                  required
                  placeholder="2â€“3 hours"
                />
              </label>
              <label>
                Service mode
                <select name="serviceMode">
                  <option>Home Visit</option>
                  <option>Shop Drop-off</option>
                </select>
              </label>
              <label>
                Service area
                <input
                  name="serviceArea"
                  required
                  placeholder="Dhanmondi, Dhaka"
                />
              </label>
              <label className="span-2">
                Description
                <textarea name="description" required minLength={20} rows={4} />
              </label>
              <label className="span-2">
                Service photo
                <input name="image" type="file" required accept="image/*" />
              </label>
              <div className="span-2">
                <p className="muted">
                  Your listing will be reviewed before it appears to customers.
                </p>
                <button className="button button-primary" disabled={busy}>
                  {busy ? "Uploadingâ€¦" : "Submit for approval"}
                </button>
              </div>
            </form>
          </section>
        ) : null}
        {page === "my-services" && role === "technician" ? <TechnicianServices services={services} busy={busy} onAvailability={changeAvailability} onSave={saveService} onDelete={deleteService} /> : null}
        {page === "services" && role === "admin" ? <AdminServicesTable services={services} onReview={reviewService} /> : null}
        {page === "users" && role === "admin" ? <AdminUsersTable users={users} adminEmail={user.email} onRoleChange={changeUserRole} /> : null}
        {page === "home" && <DashboardMetrics items={metrics} />}
        {page === "home" && <DashboardCharts role={role} email={user.email} bookings={bookings} services={services} users={users} payments={payments} />}
        {role === "customer" && (page === "home" || page === "bookings") && <CustomerBookings bookings={bookings} busy={busy} onCancel={(id) => run(() => api(`/api/bookings/${id}/cancel`, { method: "PATCH" }), "Request cancelled.")} onPay={pay} />}
        {role === "technician" && (page === "home" || page === "requests") && <TechnicianRequests bookings={bookings} busy={busy} onStatus={updateStatus} />}
        {role === "admin" && (page === "home" || page === "bookings") && <AdminBookingsTable bookings={bookings} />}
        {role === "customer" && page === "payments" && <CustomerPaymentHistory payments={payments} />}
        {role === "admin" && page === "transactions" && (
          <AdminPaymentsTable payments={payments} />
        )}
        {role === "technician" && page === "home" && <TechnicianPerformance bookings={bookings} />}
      </main>
    </div>
  )
}



