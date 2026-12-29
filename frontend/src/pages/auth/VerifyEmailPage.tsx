import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { getApiError, useCooldown } from "@/pages/auth/AuthHelpers"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { ShimmerButton } from "@/components/ui/shimmer-button"

export default function VerifyEmailPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const stateEmail = (location.state as { email?: string } | null)?.email ?? ""
  const [email, setEmail] = useState(stateEmail)
  const [otp, setOtp] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useCooldown(0)

  const verify = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await authApi.verifyEmail({ email: email.trim(), otp })
      toast.success("Email verified.")
      navigate("/onboarding")
    } catch (error) {
      toast.error(getApiError(error).message)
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
      toast.error(apiError.message)
      if (apiError.status === 429) setCooldown(60)
    }
  }

  return (
    <AuthLayout title="Verify your email" description="Enter the 6-character code sent to your inbox." defaultLightOn footer={<Link to="/login">Back to login</Link>}>
      <form className="auth-form" onSubmit={verify}>
        <div className="auth-field"><label htmlFor="verify-email">Email</label><input id="verify-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
        <fieldset className="otp-field"><legend>Verification code</legend><InputOTP id="verify-otp" maxLength={6} value={otp} onChange={setOtp} autoComplete="one-time-code"><InputOTPGroup>{[0,1,2,3,4,5].map((index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP></fieldset>
        <ShimmerButton type="submit" disabled={submitting || otp.length !== 6} className="auth-submit" background="rgb(37 99 235)" shimmerDuration="2.4s">{submitting ? "Verifying..." : "Verify email"}</ShimmerButton>
        <button type="button" className="auth-text-button" onClick={resend} disabled={cooldown > 0}>{cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend code"}</button>
      </form>
    </AuthLayout>
  )
}
