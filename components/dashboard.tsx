"use client"
import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { api, categories, money, roleHome } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import type { Service } from "@/components/service-card"
import { DashboardMetrics } from "@/components/dashboard-metrics"
import { uploadServiceImage } from "@/lib/upload-image"
import { notify } from "@/components/toast-provider"
import { DashboardCharts } from "@/components/dashboard/dashboard-charts"
import { PaymentBadge, StatusBadge } from "@/components/dashboard/shared"
import { ProfileDashboard } from "@/components/dashboard/profile"
import { TechnicianPerformance } from "@/components/dashboard/technician"
import { CustomerPaymentHistory } from "@/components/dashboard/customer"
import { AdminBookingsTable, AdminPaymentsTable } from "@/components/dashboard/admin"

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
const statusSequence = [
  "requested",
  "accepted",
  "in-progress",
  "completed",
  "paid",
]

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
  async function updateStatus(item: Booking, status: string) {
    let finalAmount = item.finalAmount
    if (status === "completed") {
      const value = window.prompt(
        "Enter the final amount in USD",
        String(item.basePrice)
      )
      if (value === null) return
      finalAmount = Number(value)
      if (!(finalAmount > 0)) {
        notify("Final amount must be greater than zero.", "error")
        return
      }
    }
    if (
      status === "rejected" &&
      !window.confirm("Reject this repair request? This cannot be undone.")
    )
      return
    await run(
      () =>
        api(`/api/bookings/${item._id}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status, finalAmount }),
        }),
      `Request updated to ${status}.`
    )
  }
  async function pay(item: Booking) {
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
          { label: "My repair requests", value: bookings.length },
          {
            label: "In progress",
            value: bookings.filter((b) =>
              ["accepted", "in-progress"].includes(b.status)
            ).length,
          },
          {
            label: "Completed",
            value: bookings.filter((b) => b.status === "completed").length,
          },
          { label: "Payments made", value: payments.length },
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
            {
              label: "Jobs completed",
              value: bookings.filter(
                (b) => b.status === "completed" || b.paymentStatus === "paid"
              ).length,
            },
          ]
        : [
            { label: "Registered users", value: users.length },
            { label: "Service listings", value: services.length },
            { label: "Repair jobs", value: bookings.length },
            {
              label: "Stripe revenue",
              value: money(
                payments.reduce(
                  (sum, payment) => sum + Number(payment.amount || 0),
                  0
                )
              ),
            },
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
        {page === "my-services" && role === "technician" ? (
          <section className="data-panel">
            <h2>Your listings</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Price</th>
                  <th>Review status</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((item) => (
                  <tr key={item._id}>
                    <td>{item.title}</td>
                    <td>{money(item.basePrice)}</td>
                    <td>
                      <StatusBadge status={item.approvalStatus} />
                    </td>
                    <td>{item.isAvailable ? "Available" : "Paused"}</td>
                    <td>
                      <div className="action-row">
                        <button
                          className="small-button"
                          onClick={() => {
                            const title = window.prompt(
                              "Edit service title",
                              item.title
                            )
                            if (title === null) return
                            const price = window.prompt(
                              "Edit starting price (USD)",
                              String(item.basePrice)
                            )
                            if (price === null) return
                            const description = window.prompt(
                              "Edit service description",
                              item.description
                            )
                            if (description === null) return
                            run(
                              () =>
                                api(`/api/services/${item._id}`, {
                                  method: "PATCH",
                                  body: JSON.stringify({
                                    title,
                                    basePrice: Number(price),
                                    description,
                                  }),
                                }),
                              "Service updated and sent for admin review."
                            )
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="small-button"
                          onClick={() =>
                            run(
                              () =>
                                api(`/api/services/${item._id}`, {
                                  method: "PATCH",
                                  body: JSON.stringify({
                                    isAvailable: !item.isAvailable,
                                  }),
                                }),
                              "Availability updated."
                            )
                          }
                        >
                          {item.isAvailable ? "Pause" : "Publish"}
                        </button>
                        <button
                          className="small-button"
                          onClick={() =>
                            window.confirm(
                              "Delete this service? This cannot be undone."
                            ) &&
                            run(
                              () =>
                                api(`/api/services/${item._id}`, {
                                  method: "DELETE",
                                }),
                              "Service deleted."
                            )
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!services.length && (
              <div className="empty-state">
                <h3>No services yet</h3>
                <Link
                  className="button button-primary"
                  href="/dashboard/technician/add-service"
                >
                  Add your first service
                </Link>
              </div>
            )}
          </section>
        ) : null}
        {page === "services" && role === "admin" ? (
          <section className="data-panel">
            <h2>Service listings Â· moderation queue</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Technician</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Review</th>
                </tr>
              </thead>
              <tbody>
                {services.map((item) => (
                  <tr key={item._id}>
                    <td>{item.title}</td>
                    <td>{item.technicianName}</td>
                    <td>{item.category}</td>
                    <td>{money(item.basePrice)}</td>
                    <td>
                      <StatusBadge status={item.approvalStatus} />
                    </td>
                    <td>
                      <div className="action-row">
                        <button
                          className="small-button"
                          onClick={() =>
                            run(
                              () =>
                                api(
                                  `/api/admin/services/${item._id}/approval`,
                                  {
                                    method: "PATCH",
                                    body: JSON.stringify({
                                      approvalStatus: "approved",
                                    }),
                                  }
                                ),
                              "Service approved."
                            )
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="small-button"
                          onClick={() =>
                            run(
                              () =>
                                api(
                                  `/api/admin/services/${item._id}/approval`,
                                  {
                                    method: "PATCH",
                                    body: JSON.stringify({
                                      approvalStatus: "rejected",
                                    }),
                                  }
                                ),
                              "Service rejected."
                            )
                          }
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}
        {page === "users" && role === "admin" ? (
          <section className="data-panel">
            <h2>Registered users</h2>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Area</th>
                  <th>Role</th>
                  <th>Update role</th>
                </tr>
              </thead>
              <tbody>
                {users.map((item) => (
                  <tr key={item._id}>
                    <td>{item.name}</td>
                    <td>{item.email}</td>
                    <td>{item.area || "â€”"}</td>
                    <td>
                      <span className="badge">{item.role}</span>
                    </td>
                    <td>
                      <select
                        className="filter-control"
                        value={item.role}
                        onChange={(e) =>
                          run(
                            () =>
                              api(`/api/admin/users/${item._id}/role`, {
                                method: "PATCH",
                                body: JSON.stringify({ role: e.target.value }),
                              }),
                            "User role updated."
                          )
                        }
                      >
                        <option>customer</option>
                        <option>technician</option>
                        <option>admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        ) : null}
        {(page === "home" || page === "bookings" || page === "requests") && (
          <>
            <DashboardMetrics items={metrics} />
            {page === "home" && (
              <DashboardCharts
                role={role}
                email={user.email}
                bookings={bookings}
                services={services}
                users={users}
                payments={payments}
              />
            )}
            <section className="data-panel">
              <h2>
                {role === "technician"
                  ? "Incoming repair requests"
                  : role === "admin"
                    ? "All repair jobs"
                    : "Your repair requests"}
              </h2>
              {bookings.length ? (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Service / customer</th>
                      {role !== "customer" && <th>Customer</th>}
                      {role !== "technician" && <th>Technician</th>}
                      <th>Preferred date</th>
                      <th>Status</th>
                      <th>Final amount</th>
                      <th>Next step</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <b>{item.serviceTitle}</b>
                          <br />
                          <small>
                            {role === "customer"
                              ? item.technicianName
                              : item.customerName}
                          </small>
                        </td>
                        {role !== "customer" && (
                          <td>
                            {item.customerName}
                            <br />
                            {item.customerPhone}
                          </td>
                        )}
                        {role !== "technician" && (
                          <td>{item.technicianName}</td>
                        )}
                        <td>
                          {item.preferredDate
                            ? new Date(item.preferredDate).toLocaleDateString()
                            : "â€”"}
                        </td>
                        <td>
                          <StatusBadge status={item.status} />
                          {role === "customer" && (
                            <div className="progress-steps">
                              {statusSequence.map((s) => (
                                <span
                                  className="progress-step"
                                  key={s}
                                  style={{
                                    opacity:
                                      item.status === s ||
                                      (s === "paid" &&
                                        item.paymentStatus === "paid") ||
                                      statusSequence.indexOf(item.status) >
                                        statusSequence.indexOf(s)
                                        ? 1
                                        : 0.4,
                                  }}
                                >
                                  {s}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td>
                          {money(item.finalAmount || item.basePrice)}{" "}
                          <PaymentBadge status={item.paymentStatus} />
                        </td>
                        <td>
                          <div className="action-row">
                            {role === "technician" &&
                              item.status === "requested" && (
                                <>
                                  <button
                                    className="small-button"
                                    onClick={() =>
                                      updateStatus(item, "accepted")
                                    }
                                  >
                                    Accept
                                  </button>
                                  <button
                                    className="small-button"
                                    onClick={() =>
                                      updateStatus(item, "rejected")
                                    }
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            {role === "technician" &&
                              item.status === "accepted" && (
                                <button
                                  className="small-button"
                                  onClick={() =>
                                    updateStatus(item, "in-progress")
                                  }
                                >
                                  Start job
                                </button>
                              )}
                            {role === "technician" &&
                              item.status === "in-progress" && (
                                <button
                                  className="small-button"
                                  onClick={() =>
                                    updateStatus(item, "completed")
                                  }
                                >
                                  Mark complete
                                </button>
                              )}
                            {role === "customer" &&
                              item.status === "requested" && (
                                <button
                                  className="small-button"
                                  onClick={() =>
                                    window.confirm(
                                      "Cancel this repair request?"
                                    ) &&
                                    run(
                                      () =>
                                        api(
                                          `/api/bookings/${item._id}/cancel`,
                                          { method: "PATCH" }
                                        ),
                                      "Request cancelled."
                                    )
                                  }
                                >
                                  Cancel
                                </button>
                              )}
                            {role === "customer" &&
                              item.status === "completed" &&
                              item.paymentStatus === "unpaid" && (
                                <button
                                  className="small-button"
                                  onClick={() => pay(item)}
                                >
                                  Pay now
                                </button>
                              )}
                            {role === "customer" &&
                              item.paymentStatus === "paid" && (
                                <span>Paid âœ“</span>
                              )}
                            {role === "admin" && <span>View only</span>}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="empty-state">
                  <h3>No repair jobs yet</h3>
                  <p>When someone needs a repair, youâ€™ll see it here.</p>
                  {role === "customer" ? (
                    <Link className="button button-primary" href="/services">
                      Browse services
                    </Link>
                  ) : role === "technician" ? (
                    <Link
                      className="button button-primary"
                      href="/dashboard/technician/add-service"
                    >
                      List a service
                    </Link>
                  ) : null}
                </div>
              )}
            </section>
          </>
        )}
        {role === "customer" && page === "payments" && <CustomerPaymentHistory payments={payments} />}
        {role === "admin" && page === "transactions" && (
          <AdminPaymentsTable payments={payments} />
        )}
        {role === "admin" && page === "bookings" && (
          <AdminBookingsTable bookings={bookings} />
        )}
        {role === "technician" && (page === "home" || page === "requests") && <TechnicianPerformance bookings={bookings} />}
      </main>
    </div>
  )
}
