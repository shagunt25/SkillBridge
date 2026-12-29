import axios, { type InternalAxiosRequestConfig } from "axios"
import { normalizeApiError as normalizeApiErrorText } from "@/lib/apiError"

export interface SlowRequestEvent {
  url: string
  durationMs: number
}

type UnauthorizedHandler = () => void
type SlowRequestListener = (event: SlowRequestEvent) => void
export const STANDARD_REQUEST_TIMEOUT_MS = 15_000
export const AI_PDF_REQUEST_TIMEOUT_MS = 90_000

const baseURL = import.meta.env.VITE_API_BASE_URL ?? ""
const LONG_RUNNING_ROUTE =
  /\/api\/(resume\/upload|target\/(career|job)|analysis\/prioritized-skills|roadmap\/generate)$/
const PUBLIC_AUTH_PATHS = [
  "/",
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
]

export const api = axios.create({
  baseURL,
  timeout: STANDARD_REQUEST_TIMEOUT_MS,
  withCredentials: true,
})

let unauthorizedHandler: UnauthorizedHandler | undefined
const slowRequestListeners = new Set<SlowRequestListener>()
const slowRequestSettledListeners = new Set<() => void>()
const slowRequestTimers = new WeakMap<InternalAxiosRequestConfig, number>()
const slowRequestActive = new WeakSet<InternalAxiosRequestConfig>()

export function setUnauthorizedHandler(handler: UnauthorizedHandler | undefined) {
  unauthorizedHandler = handler
}

export function subscribeToSlowRequests(listener: SlowRequestListener) {
  slowRequestListeners.add(listener)
  return () => {
    slowRequestListeners.delete(listener)
  }
}

export function onSlowRequest(listener: SlowRequestListener) {
  return subscribeToSlowRequests(listener)
}

export function onSlowRequestSettled(listener: () => void) {
  slowRequestSettledListeners.add(listener)
  return () => {
    slowRequestSettledListeners.delete(listener)
  }
}

function settleSlowRequest(config: InternalAxiosRequestConfig | undefined) {
  if (!config) return
  const timer = slowRequestTimers.get(config)
  if (timer !== undefined) {
    window.clearTimeout(timer)
    slowRequestTimers.delete(config)
  }
  if (slowRequestActive.has(config)) {
    slowRequestActive.delete(config)
    slowRequestSettledListeners.forEach((listener) => listener())
  }
}

export function normalizeApiError(error: unknown): { status?: number; message: string; details: string[] } {
  const message = normalizeApiErrorText(error)
  const status = axios.isAxiosError(error) ? error.response?.status : undefined
  return { status, message, details: [message] }
}

api.interceptors.request.use((config) => {
  if (config.url && LONG_RUNNING_ROUTE.test(config.url)) {
    config.timeout = AI_PDF_REQUEST_TIMEOUT_MS
  } else {
    config.timeout = STANDARD_REQUEST_TIMEOUT_MS
  }

  const startedAt = Date.now()
  const timer = window.setTimeout(() => {
    const url = config.url ?? ""
    const event = { url, durationMs: Date.now() - startedAt }
    slowRequestActive.add(config)
    slowRequestListeners.forEach((listener) => listener(event))
  }, 3_000)

  slowRequestTimers.set(config, timer)
  return config
})

api.interceptors.response.use(
  (response) => {
    const config = response.config as InternalAxiosRequestConfig
    settleSlowRequest(config)
    return response
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const config = error.config as InternalAxiosRequestConfig | undefined
      settleSlowRequest(config)

      const status = error.response?.status
      if (status === 401) {
        unauthorizedHandler?.()

        if (!PUBLIC_AUTH_PATHS.includes(window.location.pathname)) {
          window.location.replace("/login")
        }
      }
    }

    return Promise.reject(error)
  },
)

export function isPublicAuthPath(pathname: string) {
  return PUBLIC_AUTH_PATHS.includes(pathname)
}

