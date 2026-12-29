import { useEffect, useRef, useState } from "react"
import { Outlet, useLocation, useNavigate } from "react-router-dom"
import { Lock, Settings, LogOut } from "lucide-react"

import { authApi, dashboardApi } from "@/api/endpoints"
import { useAuth } from "@/context/AuthContext"
import { OriginAwareMenu, TapPillGlide } from "@/components/motion"
import { SettingsDrawer } from "@/components/SettingsDrawer"
import { subscribeToSlowRequests } from "@/api/client"
import { GlassToastProvider } from "@/components/motion/GlassToastProvider"

export function AppShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, clearUser } = useAuth()
  const [compact, setCompact] = useState(false)
  const [progress, setProgress] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [hasRoadmap, setHasRoadmap] = useState(false)
  const [slow, setSlow] = useState(false)
  const avatarRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const titles: Record<string, string> = {
      "/": "SkillBridge — Turn your resume into a clear path",
      "/login": "Sign in · SkillBridge",
      "/signup": "Create account · SkillBridge",
      "/verify-email": "Verify email · SkillBridge",
      "/forgot-password": "Forgot password · SkillBridge",
      "/reset-password": "Reset password · SkillBridge",
      "/onboarding": "Onboarding · SkillBridge",
      "/dashboard": "Dashboard · SkillBridge",
      "/roadmap": "Roadmap · SkillBridge",
    }
    document.title = titles[location.pathname] ?? "Page not found · SkillBridge"
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => {
      setCompact(window.scrollY >= 24)
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      setProgress(Math.max(0, Math.min(1, window.scrollY / max)))
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!user) return
    void dashboardApi.get()
      .then((response) => setHasRoadmap(Boolean(response.data.roadmap?.length)))
      .catch(() => setHasRoadmap(false))
  }, [user])

  useEffect(() => {
    const unsubscribe = subscribeToSlowRequests(() => {
      setSlow(true)
      window.setTimeout(() => setSlow(false), 5000)
    })
    return unsubscribe
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [])

  const authRoutes = ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password"]
  const isAuthRoute = authRoutes.includes(location.pathname)
  const hideTabs = location.pathname === "/onboarding"

  const logout = async () => {
    try {
      await authApi.logout()
    } finally {
      clearUser()
      navigate("/", { replace: true })
    }
  }

  const initials = user?.name
    ? user.name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()
    : "SB"

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      {!isAuthRoute ? (
        <header className="adaptive-nav" aria-label="Primary navigation">
          <div className={`adaptive-nav-inner ${compact ? "is-compact" : ""}`}>
            <button type="button" className="adaptive-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Scroll SkillBridge to top">
              SkillBridge ↑
            </button>
            {!hideTabs ? (
              <nav className="adaptive-tabs" aria-label="Workspace">
                <TapPillGlide active={location.pathname === "/"} className="adaptive-tab" onClick={() => navigate("/")} aria-current={location.pathname === "/" ? "page" : undefined}>
                  Home
                </TapPillGlide>
                {user ? (
                  <>
                    <TapPillGlide active={location.pathname === "/dashboard"} className="adaptive-tab" onClick={() => navigate("/dashboard")} aria-current={location.pathname === "/dashboard" ? "page" : undefined}>
                      Dashboard
                    </TapPillGlide>
                    {hasRoadmap ? (
                      <TapPillGlide active={location.pathname === "/roadmap"} className="adaptive-tab" onClick={() => navigate("/roadmap")} aria-current={location.pathname === "/roadmap" ? "page" : undefined}>
                        Roadmap
                      </TapPillGlide>
                    ) : (
                      <button type="button" className="adaptive-tab is-disabled" aria-disabled="true" title="Generate a roadmap to unlock this page">
                        <Lock aria-hidden="true" size={14} /> Roadmap
                      </button>
                    )}
                  </>
                ) : null}
              </nav>
            ) : <div />}
            {user ? (
              <div style={{ position: "relative", justifySelf: "end" }}>
                <button ref={avatarRef} type="button" className="adaptive-avatar" aria-haspopup="menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>{initials}</button>
                <OriginAwareMenu open={menuOpen}>
                  <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); setSettingsOpen(true) }}><Settings aria-hidden="true" size={16} /> Settings</button>
                  <button type="button" role="menuitem" onClick={logout}><LogOut aria-hidden="true" size={16} /> Log out</button>
                </OriginAwareMenu>
              </div>
            ) : null}
            <div className="adaptive-nav-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
          </div>
        </header>
      ) : null}
      {slow ? <div className="request-status" role="status" aria-live="polite">Waking up server instance...</div> : null}
      <Outlet />
      <SettingsDrawer open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <GlassToastProvider />
    </div>
  )
}
