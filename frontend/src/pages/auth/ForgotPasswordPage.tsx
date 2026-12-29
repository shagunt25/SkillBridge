import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { authApi } from "@/api/endpoints"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { getApiError, useCooldown } from "@/pages/auth/AuthHelpers"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { ShimmerButton } from "@/components/ui/shimmer-button"
import { Eye, EyeOff } from "lucide-react"

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [resetToken, setResetToken] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [cooldown, setCooldown] = useCooldown(0)

  useEffect(() => {
    if (step > 1) {
      const heading = document.querySelector<HTMLHeadingElement>("#auth-title")
      heading?.setAttribute("tabindex", "-1")
      heading?.focus()
    }
  }, [step])

  const requestOtp = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      await authApi.forgotPassword({ email: email.trim() })
      setStep(2)
      setCooldown(60)
    } catch (error) {
      const apiError = getApiError(error)
      toast.error(apiError.message)
      if (apiError.status === 429) setCooldown(60)
    } finally {
      setSubmitting(false)
    }
  }

  const verifyOtp = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    try {
      const response = await authApi.verifyResetOtp({ email: email.trim(), otp })
      setResetToken(response.data.reset_token)
      setStep(3)
    } catch (error) {
      toast.error(getApiError(error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const resetPassword = async (event: FormEvent) => {
    event.preventDefault()
    if (password.length < 8 || password.length > 64) {
      toast.error("Password must be between 8 and 64 characters.")
      document.querySelector<HTMLInputElement>("#reset-password")?.focus()
      return
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.")
      document.querySelector<HTMLInputElement>("#reset-confirm-password")?.focus()
      return
    }
    setSubmitting(true)
    try {
      await authApi.resetPassword({ reset_token: resetToken, new_password: password })
      toast.success("Password reset successfully.")
      navigate("/login")
    } catch (error) {
      toast.error(getApiError(error).message)
    } finally {
      setSubmitting(false)
    }
  }

  const resend = async () => {
    if (cooldown > 0) return
    try {
      await authApi.forgotPassword({ email: email.trim() })
      setCooldown(60)
      toast.success("A new reset code was sent.")
    } catch (error) {
      const apiError = getApiError(error)
      toast.error(apiError.message)
      if (apiError.status === 429) setCooldown(60)
    }
  }

  return (
    <AuthLayout title={step === 1 ? "Reset your password" : step === 2 ? "Enter reset code" : "Choose a new password"} description={step === 1 ? "We’ll email you a 6-character recovery code." : step === 2 ? "Enter the code sent to your email." : "Use 8–64 characters for your new password."} defaultLightOn footer={<Link to="/login">Back to login</Link>}>
      {step === 1 ? <form className="auth-form" onSubmit={requestOtp}><div className="auth-field"><label htmlFor="forgot-email">Email</label><input id="forgot-email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required /></div><ShimmerButton type="submit" disabled={submitting} className="auth-submit" background="rgb(37 99 235)"> {submitting ? "Sending..." : "Send reset code"}</ShimmerButton></form> : null}
      {step === 2 ? <form className="auth-form" onSubmit={verifyOtp}><fieldset className="otp-field"><legend>Reset code</legend><InputOTP maxLength={6} value={otp} onChange={setOtp} autoComplete="one-time-code"><InputOTPGroup>{[0,1,2,3,4,5].map((index) => <InputOTPSlot key={index} index={index} />)}</InputOTPGroup></InputOTP></fieldset><ShimmerButton type="submit" disabled={submitting || otp.length !== 6} className="auth-submit" background="rgb(37 99 235)"> {submitting ? "Verifying..." : "Verify code"}</ShimmerButton><button type="button" className="auth-text-button" onClick={resend} disabled={cooldown > 0}>{cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend code"}</button></form> : null}
      {step === 3 ? <form className="auth-form" onSubmit={resetPassword}><div className="auth-field"><label htmlFor="reset-password">New password</label><div className="password-field"><input id="reset-password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={64} value={password} onChange={(event) => setPassword(event.target.value)} aria-describedby="reset-password-feedback" required /><button type="button" aria-label="Hold to reveal password" onPointerDown={() => setShowPassword(true)} onPointerUp={() => setShowPassword(false)} onPointerLeave={() => setShowPassword(false)} onPointerCancel={() => setShowPassword(false)} onKeyDown={(event) => { if (event.key === " " || event.key === "Enter") setShowPassword(true) }} onKeyUp={() => setShowPassword(false)} onBlur={() => setShowPassword(false)}>{showPassword ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}</button></div></div><p id="reset-password-feedback" className="password-match">{password.length >= 8 ? "Password has at least 8 characters." : "Password must have at least 8 characters."}</p><div className="auth-field"><label htmlFor="reset-confirm-password">Confirm new password</label><input id="reset-confirm-password" type="password" autoComplete="new-password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} aria-invalid={confirmPassword.length > 0 && confirmPassword !== password} aria-describedby="reset-confirm-feedback" required /><p id="reset-confirm-feedback" className="password-match" role={confirmPassword.length > 0 ? "alert" : undefined}>{confirmPassword.length === 0 ? "Re-enter your new password." : confirmPassword === password ? "Passwords match." : "Passwords do not match."}</p></div><ShimmerButton type="submit" disabled={submitting || password.length < 8 || password !== confirmPassword} className="auth-submit" background="rgb(37 99 235)"> {submitting ? "Resetting..." : "Reset password"}</ShimmerButton></form> : null}
    </AuthLayout>
  )
}
