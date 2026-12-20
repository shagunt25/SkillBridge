import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
} from "axios"

export interface FastApiValidationError {
  loc: Array<string | number>
  msg: string
  type: string
}

export interface NormalizedApiError {
  status?: number
  message: string
  details: string[]
}

export interface SlowRequestEvent {
  url: string
  durationMs: number
}

type UnauthorizedHandler = () => void
type SlowRequestListener = (event: SlowRequestEvent) => void

const baseURL = import.meta.env.VITE_API_BASE_URL ?? ""
const LONG_RUNNING_ROUTE =
  /\/api\/(resume\/upload|target\/(career|job)|analysis\/prioritized-skills|roadmap\/generate)$/
const PUBLIC_AUTH_PATHS = [
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
]

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  withCredentials: true,
})

let unauthorizedHandler: UnauthorizedHandler | undefined
const slowRequestListeners = new Set<SlowRequestListener>()
const slowRequestTimers = new WeakMap<InternalAxiosRequestConfig, number>()

export function setUnauthorizedHandler(handler: UnauthorizedHandler | undefined) {
  unauthorizedHandler = handler
}

export function subscribeToSlowRequests(listener: SlowRequestListener) {
  slowRequestListeners.add(listener)
  return () => {
    slowRequestListeners.delete(listener)
  }
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{
      detail?: string | FastApiValidationError[]
    }>
    const status = axiosError.response?.status
    const detail = axiosError.response?.data?.detail

    if (typeof detail === "string") {
      return { status, message: detail, details: [detail] }
    }

    if (Array.isArray(detail)) {
      const details = detail.map((item) => item.msg || "Invalid request.")
      return {
        status,
        message: details.join(" "),
        details,
      }
    }

    if (axiosError.code === "ECONNABORTED") {
      return {
        status,
        message: "The request timed out. Please try again.",
        details: ["The request timed out. Please try again."],
      }
    }

    if (!axiosError.response) {
      return {
        status,
        message: "Unable to reach the server. Check your connection and try again.",
        details: ["Unable to reach the server. Check your connection and try again."],
      }
    }
  }

  return {
    message: "An unexpected error occurred.",
    details: ["An unexpected error occurred."],
  }
}

api.interceptors.request.use((config) => {
  if (config.url && LONG_RUNNING_ROUTE.test(config.url)) {
    config.timeout = 90_000
  } else {
    config.timeout = 15_000
  }

  const startedAt = Date.now()
  const timer = window.setTimeout(() => {
    const url = config.url ?? ""
    const event = { url, durationMs: Date.now() - startedAt }
    slowRequestListeners.forEach((listener) => listener(event))
  }, 3_000)

  slowRequestTimers.set(config, timer)
  return config
})

api.interceptors.response.use(
  (response) => {
    const config = response.config as InternalAxiosRequestConfig
    const timer = slowRequestTimers.get(config)
    if (timer !== undefined) {
      window.clearTimeout(timer)
      slowRequestTimers.delete(config)
    }
    return response
  },
  (error: unknown) => {
    if (axios.isAxiosError(error)) {
      const config = error.config as InternalAxiosRequestConfig | undefined
      if (config) {
        const timer = slowRequestTimers.get(config)
        if (timer !== undefined) {
          window.clearTimeout(timer)
          slowRequestTimers.delete(config)
        }
      }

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

