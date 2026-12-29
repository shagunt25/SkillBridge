import { useEffect } from "react"
import {
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom"

import { AuthProvider } from "@/context/AuthContext"
import { ProtectedRoute } from "@/components/auth/ProtectedRoute"
import { GlassToastProvider } from "@/components/motion/GlassToastProvider"
import { HexPhosphorCanvas } from "@/components/background/HexPhosphorCanvas"
import LoginPage from "@/pages/auth/LoginPage"
import SignupPage from "@/pages/auth/SignupPage"
import VerifyEmailPage from "@/pages/auth/VerifyEmailPage"
import ForgotPasswordPage from "@/pages/auth/ForgotPasswordPage"
import ResetPasswordPage from "@/pages/auth/ResetPasswordPage"
import { NotFoundPage } from "@/pages/NotFoundPage"

const ROUTE_TITLES: Record<string, string> = {
  "/login": "Login",
  "/signup": "Sign Up",
  "/verify-email": "Verify Email",
  "/forgot-password": "Forgot Password",
  "/reset-password": "Reset Password",
  "/dashboard": "Dashboard",
  "/resume": "Resume",
  "/target": "Career Target",
  "/gap-analysis": "Gap Analysis",
  "/roadmap": "Roadmap",
  "/account": "Account & Security",
  "/": "SkillBridge",
}

function RouteFocusManager() {
  const location = useLocation()

  useEffect(() => {
    const title = ROUTE_TITLES[location.pathname] ?? "Page Not Found"
    document.title = `${title} - SkillBridge`
    const frame = window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("#main-content")?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname])

  return null
}

function AppShell() {
  return (
    <>
      <HexPhosphorCanvas />
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <RouteFocusManager />
      <Outlet />
    </>
  )
}

function PlaceholderPage({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <main id="main-content" tabIndex={-1} className="app-placeholder">
      <h1>{title}</h1>
      <p>{description}</p>
    </main>
  )
}

const protectedPages: Array<{
  path: string
  title: string
  description: string
}> = [
  { path: "/dashboard", title: "Dashboard", description: "Authenticated dashboard foundation route." },
  { path: "/resume", title: "Resume", description: "Resume upload foundation route." },
  { path: "/target", title: "Career Target", description: "Career and job target foundation route." },
  { path: "/gap-analysis", title: "Gap Analysis", description: "Skill-gap foundation route." },
  { path: "/roadmap", title: "Roadmap", description: "Roadmap and progress foundation route." },
  { path: "/account", title: "Account & Security", description: "Account and security foundation route." },
]

export function App() {
  return (
    <AuthProvider>
      <GlassToastProvider />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route element={<AppShell />}>
          <Route element={<ProtectedRoute />}>
            {protectedPages.map((page) => (
              <Route
                key={page.path}
                path={page.path}
                element={<PlaceholderPage title={page.title} description={page.description} />}
              />
            ))}
          </Route>
          <Route path="/" element={<PlaceholderPage title="SkillBridge" description="Career intelligence foundation." />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
