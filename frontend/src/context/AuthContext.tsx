import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { useNavigate } from "react-router-dom"

import { setUnauthorizedHandler } from "@/api/client"
import { authApi, usersApi } from "@/api/endpoints"
import type { UserResponse } from "@/types/contracts"

interface AuthContextValue {
  user: UserResponse | null
  isLoading: boolean
  isAuthenticated: boolean
  refreshUser: () => Promise<UserResponse | null>
  clearUser: () => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const clearUser = useCallback(() => {
    setUser(null)
  }, [])

  const navigate = useNavigate()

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

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
      navigate("/")
    }
  }, [navigate])

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      refreshUser,
      clearUser,
      logout,
    }),
    [user, isLoading, refreshUser, clearUser, logout],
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
