import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"

import { authApi } from "@/api/endpoints"
import { getApiError } from "@/pages/auth/AuthHelpers"
import { AuthStage } from "@/components/auth/AuthStage"
import { HoldRevealPasswordInput } from "@/components/motion/HoldRevealPasswordInput"
import { MagneticButton } from "@/components/motion/MagneticButton"
import { usePageTitle } from "@/hooks/usePageTitle"

export default function SignupPage() {
  usePageTitle("Create account · SkillBridge")
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [conflict, setConflict] = useState("")
  const [formError, setFormError] = useState("")
  const [nameError, setNameError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [confirmError, setConfirmError] = useState("")
  const [confirmTouched, setConfirmTouched] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setConflict("")
    setFormError("")
    setNameError("")
    setEmailError("")
    setPasswordError("")
    setConfirmError("")
    setConfirmTouched(true)
    const trimmedName = name.trim()
    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setNameError("Enter a name between 2 and 50 characters.")
      document.querySelector<HTMLInputElement>("#signup-name")?.focus()
      return
    }
    if (!email.trim()) {
      setEmailError("Enter your email address.")
      document.querySelector<HTMLInputElement>("#signup-email")?.focus()
      return
    }
    if (password.length < 8 || password.length > 64) {
      setPasswordError("Password must be between 8 and 64 characters.")
      document.querySelector<HTMLInputElement>("#signup-password")?.focus()
      return
    }
    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match.")
      document.querySelector<HTMLInputElement>("#signup-confirm-password")?.focus()
      return
    }
    setSubmitting(true)
    try {
      await authApi.signup({ name: trimmedName, email: email.trim(), password })
      navigate("/verify-email", { state: { email: email.trim() } })
    } catch (error) {
      const apiError = getApiError(error)
      if (apiError.status === 409) {
        setConflict(apiError.message)
      } else {
        setFormError(apiError.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const passwordIsLongEnough = password.length >= 8
  const passwordsMatch = confirmPassword.length > 0 && password === confirmPassword

  return (
    <AuthStage
      title="Create your account"
      description="Build a clearer path from skills to opportunity."
      defaultLit={false}
      maxWidth="md"
      isTracing={submitting}
      footer={<><span>Already have an account?</span> <Link to="/login">Log in</Link></>}
    >
      {conflict ? <div className="auth-alert" role="alert">{conflict}<div><Link to="/login">Log in</Link> · <Link to="/verify-email" state={{ email: email.trim() }}>Verify email</Link></div></div> : null}
      {formError ? <div className="auth-alert" role="alert">{formError}</div> : null}
      <form className="auth-form" onSubmit={submit} noValidate>
        <p className="sr-only" role="status" aria-live="polite">{submitting ? "Creating account." : ""}</p>
        <div className="auth-field"><label htmlFor="signup-name">Full name</label><input className="glass-input w-full" id="signup-name" name="name" autoComplete="name" minLength={2} maxLength={50} value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(nameError)} aria-describedby={nameError ? "signup-name-error" : undefined} required />{nameError ? <p id="signup-name-error" className="auth-field-error" role="alert">{nameError}</p> : null}</div>
        <div className="auth-field"><label htmlFor="signup-email">Email</label><input className="glass-input w-full" id="signup-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(emailError)} aria-describedby={emailError ? "signup-email-error" : undefined} required />{emailError ? <p id="signup-email-error" className="auth-field-error" role="alert">{emailError}</p> : null}</div>
        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>
          <HoldRevealPasswordInput id="signup-password" name="password" autoComplete="new-password" minLength={8} maxLength={64} value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(passwordError)} aria-describedby={passwordError ? "signup-password-error password-requirements" : "password-requirements"} required />
          {passwordError ? <p id="signup-password-error" className="auth-field-error" role="alert">{passwordError}</p> : null}
        </div>
        <div id="password-requirements" className="pill flex flex-wrap items-center gap-2" aria-label="Password requirements">
          <span className="validation-pill mono" data-met={passwordIsLongEnough}>{passwordIsLongEnough ? "✓" : "○"} ≥ 8 chars</span>
          <span className="validation-pill mono" data-met={passwordsMatch}>{passwordsMatch ? "✓" : "○"} Passwords match</span>
        </div>
        <div className="auth-field">
          <label htmlFor="signup-confirm-password">Confirm password</label>
          <HoldRevealPasswordInput id="signup-confirm-password" name="confirmPassword" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} onBlur={() => setConfirmTouched(true)} aria-invalid={Boolean(confirmError) || (confirmTouched && confirmPassword.length > 0 && confirmPassword !== password)} aria-describedby={confirmError ? "signup-confirm-error" : confirmTouched ? "signup-confirm-feedback" : undefined} required />
          {confirmError ? <p id="signup-confirm-error" className="auth-field-error" role="alert">{confirmError}</p> : confirmTouched && confirmPassword.length > 0 ? <p id="signup-confirm-feedback" className={passwordsMatch ? "auth-field-status" : "auth-field-error"} role={passwordsMatch ? "status" : "alert"}>{passwordsMatch ? "Passwords match." : "Passwords do not match."}</p> : null}
        </div>
        <MagneticButton type="submit" disabled={submitting} className="btn-primary auth-submit" aria-busy={submitting}>{submitting ? "Creating account..." : "Create account"}</MagneticButton>
      </form>
    </AuthStage>
  )
}
