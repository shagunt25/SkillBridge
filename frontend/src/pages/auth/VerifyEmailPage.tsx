import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
import { AuthStage } from "@/components/auth/AuthStage"
import { getApiError, useCooldown } from "@/pages/auth/AuthHelpers"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { MagneticButton } from "@/components/motion/MagneticButton"
import { usePageTitle } from "@/hooks/usePageTitle"

export default function VerifyEmailPage() {
  usePageTitle("Verify email · SkillBridge")
  const location = useLocation()
  const navigate = useNavigate()
  const stateEmail = (location.state as { email?: string } | null)?.email ?? ""
  const [email, setEmail] = useState(stateEmail)
  const [otp, setOtp] = useState("")
  const [formError, setFormError] = useState("")
  const [otpError, setOtpError] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useCooldown(0)

  const verify = async (event: FormEvent) => {
    event.preventDefault()
    setFormError("")
    setOtpError("")
    if (!email.trim()) {
      setFormError("Enter the email address that should receive the code.")
      return
    }
    if (otp.length !== 6) {
      setOtpError("Enter the complete 6-character verification code.")
      return
    }
    setSubmitting(true)
    try {
      await authApi.verifyEmail({ email: email.trim(), otp })
      toast.success("Email verified.", { description: "Sign in to continue." })
      navigate("/login", { state: { email: email.trim(), verified: true } })
    } catch (error) {
      const apiError = getApiError(error)
      setOtpError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    if (cooldown > 0) return
    try {
      await authApi.resendVerificationOtp({ email: email.trim() })
      setCooldown(60)
      toast.success("A new verification code was sent.")
    } catch (error) {
      const apiError = getApiError(error)
      setFormError(apiError.message)
      if (apiError.status === 429) setCooldown(60)
    }
  }

  return (
    <AuthStage title="Verify your email" description="Enter the 6-character code sent to your inbox." defaultLit={true} isTracing={submitting} footer={<Link to="/login">Back to login</Link>}>
      <form className="auth-form" onSubmit={verify} noValidate>
        {formError ? <div className="auth-alert" role="alert">{formError}</div> : null}
        <p className="sr-only" role="status" aria-live="polite">{submitting ? "Verifying email." : cooldown === 60 ? "A new code was sent. Resend is unavailable for 60 seconds." : cooldown === 0 ? "Resend code is now available." : ""}</p>
        <div className="auth-field"><label htmlFor="verify-email">Email</label><input className="glass-input w-full" id="verify-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(formError)} aria-describedby={formError ? "verify-form-error" : undefined} required /></div>
        <fieldset className="otp-field"><legend>Verification code</legend><InputOTP id="verify-otp" aria-label="6-character verification code" aria-invalid={Boolean(otpError)} aria-describedby={otpError ? "verify-otp-error" : undefined} required maxLength={6} value={otp} onChange={(value) => { setOtp(value); if (otpError) setOtpError("") }} autoComplete="one-time-code"><InputOTPGroup>{[0,1,2,3,4,5].map((index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP>{otpError ? <p id="verify-otp-error" className="auth-field-error" role="alert">{otpError}</p> : null}</fieldset>
        <MagneticButton type="submit" disabled={submitting} className="btn-primary auth-submit" aria-busy={submitting}>{submitting ? "Verifying..." : "Verify email"}</MagneticButton>
        <button type="button" className="auth-text-button" onClick={resend} disabled={cooldown > 0}>{cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend code"}</button>
      </form>
    </AuthStage>
  )
}
