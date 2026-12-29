import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
import { AuthStage } from "@/components/auth/AuthStage"
import { HoldRevealPasswordInput } from "@/components/motion/HoldRevealPasswordInput"
import { MagneticButton } from "@/components/motion/MagneticButton"
import { getApiError } from "@/pages/auth/AuthHelpers"
import { usePageTitle } from "@/hooks/usePageTitle"

interface ResetLocationState {
  resetToken?: string
  email?: string
}

export default function ResetPasswordPage() {
  usePageTitle("Reset password · SkillBridge")
  const location = useLocation()
  const navigate = useNavigate()
  const state = (location.state as ResetLocationState | null) ?? {}
  const resetToken = state.resetToken ?? ""
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [confirmError, setConfirmError] = useState("")
  const [formError, setFormError] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const passwordIsLongEnough = password.length >= 8
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setPasswordError("")
    setConfirmError("")
    setFormError("")
    if (password.length < 8 || password.length > 64) {
      setPasswordError("Password must be between 8 and 64 characters.")
      document.querySelector<HTMLInputElement>("#reset-password")?.focus()
      return
    }
    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match.")
      document.querySelector<HTMLInputElement>("#reset-confirm-password")?.focus()
      return
    }
    setSubmitting(true)
    try {
      await authApi.resetPassword({ reset_token: resetToken, new_password: password })
      toast.success("Password reset successfully.", { description: "Sign in with your new password." })
      navigate("/login", { replace: true, state: { email: state.email ?? "" } })
    } catch (error) {
      setFormError(getApiError(error).message)
    } finally {
      setSubmitting(false)
    }
  }

  if (!resetToken) {
    return (
      <AuthStage
        title="Reset link required"
        description="Request a fresh recovery code before choosing a new password."
        defaultLit={true}
        footer={<Link to="/login">Back to login</Link>}
      >
        <div className="auth-alert" role="alert">
          This reset step needs an in-memory verification result.
        </div>
        <Link className="btn-primary auth-submit auth-link-button" to="/forgot-password">
          Return to password reset
        </Link>
      </AuthStage>
    )
  }

  return (
    <AuthStage
      title="Choose a new password"
      description="Use 8–64 characters for your new password."
      defaultLit={true}
      isTracing={submitting}
      footer={<Link to="/login">Back to login</Link>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError ? <div className="auth-alert" role="alert">{formError}</div> : null}
        <p className="sr-only" role="status" aria-live="polite">{submitting ? "Resetting password." : ""}</p>
        <div className="auth-field">
          <label htmlFor="reset-password">New password</label>
          <HoldRevealPasswordInput id="reset-password" name="password" autoComplete="new-password" minLength={8} maxLength={64} value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(passwordError)} aria-describedby={passwordError ? "reset-password-error reset-password-pills" : "reset-password-pills"} required />
          {passwordError ? <p id="reset-password-error" className="auth-field-error" role="alert">{passwordError}</p> : null}
        </div>
        <div id="reset-password-pills" className="auth-validation-pills" aria-label="Password requirements">
          <span className="validation-pill mono" data-met={passwordIsLongEnough}>{passwordIsLongEnough ? "✓" : "○"} ≥ 8 chars</span>
          <span className="validation-pill mono" data-met={passwordsMatch}>{passwordsMatch ? "✓" : "○"} Passwords match</span>
        </div>
        <div className="auth-field">
          <label htmlFor="reset-confirm-password">Confirm new password</label>
          <HoldRevealPasswordInput id="reset-confirm-password" name="confirmPassword" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={Boolean(confirmError) || (confirmPassword.length > 0 && confirmPassword !== password)} aria-describedby={confirmError ? "reset-confirm-error" : "reset-confirm-feedback"} required />
          {confirmError ? <p id="reset-confirm-error" className="auth-field-error" role="alert">{confirmError}</p> : <p id="reset-confirm-feedback" className="auth-field-status">{confirmPassword.length === 0 ? "Re-enter your new password." : passwordsMatch ? "Passwords match." : "Passwords do not match."}</p>}
        </div>
        <MagneticButton type="submit" disabled={submitting} className="btn-primary auth-submit" aria-busy={submitting}>{submitting ? "Resetting..." : "Reset password"}</MagneticButton>
      </form>
    </AuthStage>
  )
}
