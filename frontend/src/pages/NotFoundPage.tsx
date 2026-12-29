import { useNavigate } from "react-router-dom"
import { useAuth } from "@/context/AuthContext"
import { usePageTitle } from "@/hooks/usePageTitle"

export function NotFoundPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  usePageTitle("Page not found · SkillBridge", "The requested SkillBridge page could not be found.")
  return (
    <main id="main-content" tabIndex={-1} className="app-placeholder">
      <p role="status">404</p>
      <h1>Page not found</h1>
      <p>The page you requested does not exist.</p>
      <button type="button" className="btn-primary" onClick={() => navigate(user ? "/dashboard" : "/")}>
        {user ? "Back to dashboard" : "Back to home"}
      </button>
    </main>
  )
}
