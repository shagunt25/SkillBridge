import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi, dashboardApi } from "@/api/endpoints"
import { getApiError } from "@/pages/auth/AuthHelpers"
import { AuthStage } from "@/components/auth/AuthStage"
import { HoldRevealPasswordInput } from "@/components/motion/HoldRevealPasswordInput"
import { MagneticButton } from "@/components/motion/MagneticButton"
import { usePageTitle } from "@/hooks/usePageTitle"
import { useAuth } from "@/context/AuthContext"

export default function LoginPage() {
  usePageTitle("Sign in · SkillBridge")
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")
  const [emailError, setEmailError] = useState("")
  const [passwordError, setPasswordError] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError("")
    setEmailError("")
    setPasswordError("")
    if (!email.trim()) {
      setEmailError("Enter your email address.")
      document.querySelector<HTMLInputElement>("#login-email")?.focus()
      return
    }
    if (!password) {
      setPasswordError("Enter your password.")
      document.querySelector<HTMLInputElement>("#login-password")?.focus()
      return
    }
    setSubmitting(true)
    try {
      await authApi.login({ email: email.trim(), password })
      await refreshUser()
      const dashboard = await dashboardApi.get()
      const returning = dashboard.data.target_role !== null || dashboard.data.current_skills.length > 0 || dashboard.data.roadmap.length > 0
      navigate(returning ? "/dashboard" : "/onboarding")
    } catch (error) {
      const apiError = getApiError(error)
      if (apiError.status === 403) {
        toast.error("Email not verified.", { description: "Enter the verification code sent to your email." })
        navigate("/verify-email", { state: { email: email.trim() } })
      } else {
        setFormError(apiError.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthStage
      title="Welcome back"
      description="Sign in to continue your career journey."
      defaultLit={false}
      isTracing={submitting}
      footer={<><span>New to SkillBridge?</span> <Link to="/signup">Create an account</Link></>}
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        {formError ? <div id="login-error" className="auth-alert" role="alert">{formError}</div> : null}
        <p className="sr-only" role="status" aria-live="polite">{submitting ? "Signing in." : ""}</p>
        <div className="auth-field">
          <label htmlFor="login-email">Email</label>
          <input className="glass-input w-full" id="login-email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(emailError)} aria-describedby={emailError ? "login-email-error" : undefined} required />
          {emailError ? <p id="login-email-error" className="auth-field-error" role="alert">{emailError}</p> : null}
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <HoldRevealPasswordInput id="login-password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(passwordError)} aria-describedby={passwordError ? "login-password-error" : undefined} required />
          {passwordError ? <p id="login-password-error" className="auth-field-error" role="alert">{passwordError}</p> : null}
        </div>
        <Link className="auth-inline-link" to="/forgot-password">Forgot password?</Link>
        <MagneticButton type="submit" disabled={submitting} className="btn-primary auth-submit" aria-busy={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </MagneticButton>
      </form>
    </AuthStage>
  )
}
