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
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [conflict, setConflict] = useState("")

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setConflict("")
    const trimmedName = name.trim()
    if (trimmedName.length < 2 || trimmedName.length > 50 || password.length < 8 || password.length > 64) return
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
      <form className="auth-form" onSubmit={submit}>
        <div className="auth-field"><label htmlFor="signup-name">Name</label><input id="signup-name" name="name" autoComplete="name" minLength={2} maxLength={50} value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="auth-field"><label htmlFor="signup-email">Email</label><input id="signup-email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
        <div className="auth-field">
          <label htmlFor="signup-password">Password</label>
          <div className="password-field"><input id="signup-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={64} value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff /> : <Eye />}</button></div>
        </div>
        <ul className="password-checklist" aria-label="Password requirements">{checks.map(([label, met]) => <li key={label} data-met={met}>{met ? "✓" : "○"} {label}</li>)}</ul>
        <ShimmerButton type="submit" disabled={submitting} className="auth-submit" background="rgb(37 99 235)" shimmerDuration="2.4s">{submitting ? "Creating account..." : "Create account"}</ShimmerButton>
      </form>
    </AuthLayout>
  )
}
