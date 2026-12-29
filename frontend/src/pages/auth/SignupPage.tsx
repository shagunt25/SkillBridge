import { useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
import { getApiError } from "@/pages/auth/AuthHelpers"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { ShimmerButton } from "@/components/ui/shimmer-button"

export default function SignupPage() {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [conflict, setConflict] = useState("")
  const [formError, setFormError] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setConflict("")
    setFormError("")
    const trimmedName = name.trim()
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setFormError("Enter a name between 2 and 50 characters.")
      document.querySelector<HTMLInputElement>("#signup-name")?.focus()
      return
    }
    if (password.length < 8 || password.length > 64) {
      setFormError("Password must be between 8 and 64 characters.")
      document.querySelector<HTMLInputElement>("#signup-password")?.focus()
      return
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match.")
      document.querySelector<HTMLInputElement>("#signup-confirm-password")?.focus()
      return
    }
    setSubmitting(true)
    try {
      await authApi.signup({ name: trimmedName, email: email.trim(), password })
      navigate("/verify-email", { state: { email: email.trim() } })
    } catch (error) {
      const apiError = getApiError(error)
      toast.error(apiError.message)
      if (apiError.status === 409) setConflict(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const checks = [
    ["8–64 characters", password.length >= 8 && password.length <= 64],
    ["Upper & lowercase", /[a-z]/.test(password) && /[A-Z]/.test(password)],
    ["A number", /\d/.test(password)],
  ] as const

  return (
    <AuthLayout title="Create your account" description="Build a clearer path from skills to opportunity." footer={<><span>Already have an account?</span> <Link to="/login">Log in</Link></>}>
      {conflict ? <div className="auth-alert" role="alert">{conflict}<div><Link to="/login">Log in</Link> · <Link to="/verify-email" state={{ email: email.trim() }}>Verify email</Link></div></div> : null}
      {formError ? <div className="auth-alert" role="alert">{formError}</div> : null}
      <form className="auth-form" onSubmit={submit}>
        <p className="sr-only" role="status" aria-live="polite">{submitting ? "Creating account." : ""}</p>
        <div className="auth-field"><label htmlFor="signup-name">Name</label><input id="signup-name" name="name" autoComplete="name" minLength={2} maxLength={50} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={formError.includes("name")} aria-describedby={formError.includes("name") ? "signup-form-error" : undefined} required /></div>
        <div className="auth-field"><label htmlFor="signup-email">Email</label><input id="signup-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>
          <div className="password-field"><input id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={64} value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="password-requirements" required /><button type="button" aria-label="Hold to reveal password" onPointerDown={() => setShowPassword(true)} onPointerUp={() => setShowPassword(false)} onPointerLeave={() => setShowPassword(false)} onPointerCancel={() => setShowPassword(false)} onKeyDown={(event) => { if (event.key === " " || event.key === "Enter") setShowPassword(true) }} onKeyUp={() => setShowPassword(false)} onBlur={() => setShowPassword(false)}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button></div>
        </div>
        <ul id="password-requirements" className="password-checklist" aria-label="Password requirements">{checks.map(([label, met]) => <li key={label} data-met={met}>{met ? "✓" : "○"} {label}</li>)}</ul>
        <div className="auth-field">
          <label htmlFor="signup-confirm-password">Confirm password</label>
          <input id="signup-confirm-password" name="confirmPassword" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={confirmPassword.length > 0 && confirmPassword !== password} aria-describedby="signup-confirm-feedback" required />
          <p id="signup-confirm-feedback" className="password-match" role={confirmPassword.length > 0 ? "alert" : undefined}>{confirmPassword.length === 0 ? "Re-enter your password." : confirmPassword === password ? "Passwords match." : "Passwords do not match."}</p>
        </div>
        <ShimmerButton type="submit" disabled={submitting} className="auth-submit" background="rgb(37 99 235)" shimmerDuration="2.4s">{submitting ? "Creating account..." : "Create account"}</ShimmerButton>
      </form>
    </AuthLayout>
  )
}
