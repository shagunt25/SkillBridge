import { useEffect, useState } from "react"
import {
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom"

import { subscribeToSlowRequests } from "@/api/client"
import { AuthProvider, ProtectedRoute } from "@/context/AuthContext"
import { Toaster } from "@/components/ui/sonner"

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
}

function RouteFocusManager() {
  const location = useLocation()

  useEffect(() => {
    const title = ROUTE_TITLES[location.pathname] ?? "Page"
    document.title = `${title} - SkillBridge`
    const frame = window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("#main-content")?.focus()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname])

  return null
}

function AppShell() {
  const [slowRequestActive, setSlowRequestActive] = useState(false)

  useEffect(() => {
    const unsubscribe = subscribeToSlowRequests(() => {
      setSlowRequestActive(true)
      window.setTimeout(() => setSlowRequestActive(false), 5_000)
    })

    return unsubscribe
  }, [])

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <RouteFocusManager />
      {slowRequestActive ? (
        <div className="request-status" role="status" aria-live="polite">
          Waking up the server or analyzing with AI...
        </div>
      ) : null}
      <Outlet />
      <Toaster />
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

const publicPages: Array<{
  path: string
  title: string
  description: string
}> = [
  { path: "/login", title: "Login", description: "Login foundation route." },
  { path: "/signup", title: "Sign Up", description: "Sign-up foundation route." },
  { path: "/verify-email", title: "Verify Email", description: "Email verification foundation route." },
  { path: "/forgot-password", title: "Forgot Password", description: "Password recovery foundation route." },
  { path: "/reset-password", title: "Reset Password", description: "Password reset foundation route." },
]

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
      <Routes>
        <Route element={<AppShell />}>
          {publicPages.map((page) => (
            <Route
              key={page.path}
              path={page.path}
              element={<PlaceholderPage title={page.title} description={page.description} />}
            />
          ))}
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
          <Route path="*" element={<PlaceholderPage title="Page Not Found" description="The requested page does not exist." />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}

export default App
