import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { Navigate, Outlet, useLocation } from "react-router-dom"

import { setUnauthorizedHandler } from "@/api/client"
import { usersApi } from "@/api/endpoints"
import type { UserResponse } from "@/types/contracts"

interface AuthContextValue {
  user: UserResponse | null
  isLoading: boolean
  refreshUser: () => Promise<UserResponse | null>
  clearUser: () => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const clearUser = useCallback(() => {
    setUser(null)
  }, [])

  const refreshUser = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await usersApi.me()
      setUser(response.data)
      return response.data
    } catch {
      setUser(null)
      return null
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    setUnauthorizedHandler(clearUser)
    void usersApi
      .me()
      .then((response) => setUser(response.data))
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false))
    return () => setUnauthorizedHandler(undefined)
  }, [clearUser])

  const value = useMemo(
    () => ({ user, isLoading, refreshUser, clearUser }),
    [user, isLoading, refreshUser, clearUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}

export function ProtectedRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <main id="main-content" tabIndex={-1} aria-busy="true">
        <p role="status">Checking your session...</p>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
