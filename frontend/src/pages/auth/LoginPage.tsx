import { useState, type FormEvent } from "react"
import { Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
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

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await authApi.login({ email: email.trim(), password })
      await refreshUser()
      navigate("/dashboard")
    } catch (error) {
      const apiError = getApiError(error)
      toast.error(apiError.message)
      if (apiError.status === 403) navigate("/verify-email", { state: { email: email.trim() } })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" description="Sign in to continue your career journey." footer={<><span>New to SkillBridge?</span> <Link to="/signup">Create an account</Link></>}>
      <form className="auth-form" onSubmit={submit}>
        <div className="auth-field">
          <label htmlFor="login-email">Email</label>
          <input id="login-email" name="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="auth-field">
          <label htmlFor="login-password">Password</label>
          <div className="password-field">
            <input id="login-password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff /> : <Eye />}</button>
          </div>
        </div>
        <Link className="auth-inline-link" to="/forgot-password">Forgot password?</Link>
        <ShimmerButton type="submit" disabled={submitting} className="auth-submit" background="rgb(37 99 235)" shimmerDuration="2.4s">{submitting ? "Signing in..." : "Sign in"}</ShimmerButton>
      </form>
    </AuthLayout>
  )
}
