import { useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi, dashboardApi } from "@/api/endpoints"
import { getApiError } from "@/pages/auth/AuthHelpers"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { useAuth } from "@/context/AuthContext"

export default function LoginPage() {
  const navigate = useNavigate()
  const { refreshUser } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError("")
    if (!email.trim()) {
      setFormError("Enter your email address.")
      document.querySelector<HTMLInputElement>("#login-email")?.focus()
      return
    }
    if (!password) {
      setFormError("Enter your password.")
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
      setFormError(apiError.message)
      toast.error(apiError.message)
      if (apiError.status === 403) navigate("/verify-email", { state: { email: email.trim() } })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" description="Sign in to continue your career journey." footer={<><span>New to SkillBridge?</span> <Link to="/signup">Create an account</Link></>}>
      <form className="auth-form" onSubmit={submit}>
        {formError ? <div id="login-error" className="auth-alert" role="alert">{formError}</div> : null}
        <p className="sr-only" role="status" aria-live="polite">{submitting ? "Signing in." : ""}</p>
        <div className="auth-field">
          <label htmlFor="login-email">Email</label>
          <input id="login-email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={Boolean(formError)} aria-describedby={formError ? "login-error" : undefined} required />
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="password-field">
            <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={Boolean(formError)} aria-describedby={formError ? "login-error" : undefined} required />
            <button
              type="button"
              aria-label="Hold to reveal password"
              onPointerDown={() => setShowPassword(true)}
              onPointerUp={() => setShowPassword(false)}
              onPointerLeave={() => setShowPassword(false)}
              onPointerCancel={() => setShowPassword(false)}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") setShowPassword(true)
              }}
              onKeyUp={() => setShowPassword(false)}
              onBlur={() => setShowPassword(false)}
            >{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button>
          </div>
        </div>
        <Link className="auth-inline-link" to="/forgot-password">Forgot password?</Link>
        <ShimmerButton type="submit" disabled={submitting} className="auth-submit" background="rgb(37 99 235)" shimmerDuration="2.4s">{submitting ? "Signing in..." : "Sign in"}</ShimmerButton>
      </form>
    </AuthLayout>
  )
}
