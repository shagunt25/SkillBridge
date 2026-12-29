import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
import { AuthStage } from "@/components/auth/AuthStage"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { MagneticButton } from "@/components/motion/MagneticButton"
import { getApiError, useCooldown } from "@/pages/auth/AuthHelpers"
import { usePageTitle } from "@/hooks/usePageTitle"

export default function ForgotPasswordPage() {
  usePageTitle("Reset password · SkillBridge")
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2>(1)
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [emailError, setEmailError] = useState("")
  const [otpError, setOtpError] = useState("")
  const [cooldown, setCooldown] = useCooldown(0)

  useEffect(() => {
    if (step === 2) {
      const heading = document.querySelector<HTMLHeadingElement>("#auth-title")
      heading?.setAttribute("tabindex", "-1")
      heading?.focus()
    }
  }, [step])

  const requestOtp = async (event: FormEvent) => {
    event.preventDefault()
    setEmailError("")
    if (!email.trim()) {
      setEmailError("Enter the email address for your account.")
      document.querySelector<HTMLInputElement>("#forgot-email")?.focus()
      return
    }
    setSubmitting(true)
    try {
      await authApi.forgotPassword({ email: email.trim() })
      setStep(2)
      setCooldown(60)
    } catch (error) {
      const apiError = getApiError(error)
      setEmailError(apiError.message)
      if (apiError.status === 429) setCooldown(60)
    } finally {
      setSubmitting(false)
    }
  }

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault()
    setOtpError("")
    if (otp.length !== 6) {
      setOtpError("Enter the complete 6-character reset code.")
      return
    }
    setSubmitting(true)
    try {
      const response = await authApi.verifyResetOtp({ email: email.trim(), otp })
      navigate("/reset-password", {
        state: { resetToken: response.data.reset_token, email: email.trim() },
        replace: true,
      })
    } catch (error) {
      const apiError = getApiError(error)
      setOtpError(apiError.message)
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    if (cooldown > 0) return
    setSubmitting(true)
    try {
      await authApi.forgotPassword({ email: email.trim() })
      setCooldown(60)
      toast.success("A new reset code was sent.")
    } catch (error) {
      const apiError = getApiError(error)
      setOtpError(apiError.message)
      if (apiError.status === 429) setCooldown(60)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthStage
      title={step === 1 ? "Reset your password" : "Enter reset code"}
      description={step === 1 ? "We’ll email you a 6-character recovery code." : "Enter the code sent to your email."}
      defaultLit={true}
      isTracing={submitting}
      footer={<Link to="/login">Back to login</Link>}
    >
      {step === 1 ? (
        <form className="auth-form" onSubmit={requestOtp} noValidate>
          <p className="sr-only" role="status" aria-live="polite">{submitting ? "Sending reset code." : ""}</p>
          <div className="auth-field">
            <label htmlFor="forgot-email">Email</label>
            <input className="glass-input w-full" id="forgot-email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(emailError)} aria-describedby={emailError ? "forgot-email-error" : undefined} required />
            {emailError ? <p id="forgot-email-error" className="auth-field-error" role="alert">{emailError}</p> : null}
          </div>
          <MagneticButton type="submit" disabled={submitting} className="btn-primary auth-submit" aria-busy={submitting}>{submitting ? "Sending..." : "Send reset code"}</MagneticButton>
        </form>
      ) : (
        <form className="auth-form" onSubmit={verifyOtp} noValidate>
          <p className="sr-only" role="status" aria-live="polite">{submitting ? "Verifying reset code." : cooldown === 60 ? "A new code was sent. Resend is unavailable for 60 seconds." : cooldown === 0 ? "Resend code is now available." : ""}</p>
          <fieldset className="otp-field">
            <legend>Reset code</legend>
            <InputOTP id="forgot-otp" aria-label="6-character reset code" aria-invalid={Boolean(otpError)} aria-describedby={otpError ? "forgot-otp-error" : undefined} required maxLength={6} value={otp} onChange={(value) => { setOtp(value); if (otpError) setOtpError("") }} autoComplete="one-time-code">
              <InputOTPGroup>{[0, 1, 2, 3, 4, 5].map((index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup>
            </InputOTP>
            {otpError ? <p id="forgot-otp-error" className="auth-field-error" role="alert">{otpError}</p> : null}
          </fieldset>
          <MagneticButton type="submit" disabled={submitting} className="btn-primary auth-submit" aria-busy={submitting}>{submitting ? "Verifying..." : "Verify code"}</MagneticButton>
          <button type="button" className="auth-text-button" onClick={resend} disabled={cooldown > 0}>{cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend code"}</button>
        </form>
      )}
    </AuthStage>
  )
}
