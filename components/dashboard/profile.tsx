import type { FormEvent } from "react"

export type ProfileValues = {
  name: string
  email: string
  phone?: string
  area?: string
  bio?: string
}

export function ProfileDashboard({ user, role, busy, onSave }: { user: ProfileValues; role: string; busy: boolean; onSave: (event: FormEvent<HTMLFormElement>) => void }) {
  return (
    <section className="data-panel">
      <h2>Your details</h2>
      <form className="form-grid" style={{ padding: 20 }} onSubmit={onSave}>
        <label>Name<input name="name" defaultValue={user.name} required minLength={2} maxLength={80} /></label>
        <label>Email<input value={user.email} readOnly /></label>
        <label>Role<input value={role} readOnly /></label>
        <label>Phone<input name="phone" defaultValue={user.phone || ""} minLength={7} maxLength={24} /></label>
        <label>Area<input name="area" defaultValue={user.area || ""} minLength={2} maxLength={100} placeholder="e.g. Gulshan, Dhaka" /></label>
        <label className="span-2">Bio<textarea name="bio" defaultValue={user.bio || ""} maxLength={500} rows={4} /></label>
        <label className="span-2">Profile photo<input name="image" type="file" accept="image/png,image/jpeg,image/webp" /></label>
        <button className="button button-primary" disabled={busy}>Save profile</button>
      </form>
    </section>
  )
}
