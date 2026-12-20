import { useEffect, useState, type FormEvent } from "react"
import { normalizeApiError } from "@/api/client"

export function useSlowSubmit() {
  const [submitting, setSubmitting] = useState(false)
  return { submitting, setSubmitting }
}

export function getApiError(error: unknown) {
  return normalizeApiError(error)
}

export function preventSubmit(handler: () => void | Promise<void>) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void handler()
  }
}

export function useCooldown(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((current) => (current > 0 ? current - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  return [seconds, setSeconds] as const
}
