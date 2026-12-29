import { useEffect, useRef, useState, type FormEvent } from "react"
import { Eye, EyeOff, X } from "lucide-react"

import { usersApi, authApi } from "@/api/endpoints"
import { normalizeApiError } from "@/api/client"
import { useAuth } from "@/context/AuthContext"
import { HoldToConfirmButton } from "@/components/motion"
import { toast } from "sonner"

export function SettingsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, refreshUser, clearUser } = useAuth()
  const panelRef = useRef<HTMLElement>(null)
  const [oldPassword, setOldPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    panelRef.current?.querySelector<HTMLElement>("button, input")?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      previous?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  const submitPassword = async (event: FormEvent) => {
    event.preventDefault()
    if (newPassword.length < 8 || newPassword.length > 64) {
      toast.error("New password must be between 8 and 64 characters.")
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.")
      return
    }
    setBusy(true)
    try {
      await usersApi.changePassword({ old_password: oldPassword, new_password: newPassword })
      toast.success("Password changed. Refreshing your session.")
      await refreshUser()
      setOldPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch (error) {
      toast.error(normalizeApiError(error).message)
    } finally {
      setBusy(false)
    }
  }

  const deleteAccount = async () => {
    setBusy(true)
    try {
      await usersApi.deleteAccount()
      await authApi.logout().catch(() => undefined)
      clearUser()
      window.location.replace("/")
    } catch (error) {
      toast.error(normalizeApiError(error).message)
      setBusy(false)
    }
  }

  return (
    <>
      <button type="button" className="settings-backdrop" aria-label="Close settings" onClick={onClose} />
      <aside ref={panelRef} className="settings-drawer" role="dialog" aria-modal="true" aria-labelledby="settings-title">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 id="settings-title" style={{ margin: 0 }}>Settings</h1>
          <button type="button" className="adaptive-avatar" aria-label="Close settings" onClick={onClose}><X aria-hidden="true" /></button>
        </div>
        <section className="settings-section" aria-labelledby="account-summary-title">
          <h2 id="account-summary-title">Account summary</h2>
          <p>{user?.name}</p>
          <p>{user?.email}</p>
        </section>
        <section className="settings-section" aria-labelledby="change-password-title">
          <h2 id="change-password-title">Change password</h2>
          <form onSubmit={submitPassword}>
            <div className="settings-field">
              <label htmlFor="old-password">Current password</label>
              <div className="password-field">
                <input id="old-password" type={showOld ? "text" : "password"} autoComplete="current-password" value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} required />
                <button type="button" aria-label="Hold to reveal current password" onPointerDown={() => setShowOld(true)} onPointerUp={() => setShowOld(false)} onPointerLeave={() => setShowOld(false)} onPointerCancel={() => setShowOld(false)} onKeyDown={(event) => { if (event.key === " " || event.key === "Enter") setShowOld(true) }} onKeyUp={() => setShowOld(false)} onBlur={() => setShowOld(false)}>{showOld ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
              </div>
            </div>
            <div className="settings-field">
              <label htmlFor="new-password">New password</label>
              <div className="password-field">
                <input id="new-password" type={showNew ? "text" : "password"} autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} aria-describedby="new-password-match" required />
                <button type="button" aria-label="Hold to reveal new password" onPointerDown={() => setShowNew(true)} onPointerUp={() => setShowNew(false)} onPointerLeave={() => setShowNew(false)} onPointerCancel={() => setShowNew(false)} onKeyDown={(event) => { if (event.key === " " || event.key === "Enter") setShowNew(true) }} onKeyUp={() => setShowNew(false)} onBlur={() => setShowNew(false)}>{showNew ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
              </div>
              <p id="new-password-match" className="password-match" role="status">{newPassword.length >= 8 ? "At least 8 characters." : "Password must have at least 8 characters."}{confirmPassword ? ` ${confirmPassword === newPassword ? "Passwords match." : "Passwords do not match."}` : ""}</p>
            </div>
            <div className="settings-field">
              <label htmlFor="confirm-password">Confirm new password</label>
              <input id="confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={confirmPassword.length > 0 && confirmPassword !== newPassword} aria-describedby="new-password-match" required />
            </div>
            <button type="submit" className="btn-primary" disabled={busy || !oldPassword || newPassword.length < 8 || newPassword !== confirmPassword}>Change password</button>
          </form>
        </section>
        <section className="settings-section" aria-labelledby="danger-title">
          <h2 id="danger-title">Danger zone</h2>
          <p>Hold for 1.5 seconds to permanently delete your account.</p>
          <HoldToConfirmButton onConfirm={deleteAccount} disabled={busy}>Delete account</HoldToConfirmButton>
        </section>
      </aside>
    </>
  )
}
