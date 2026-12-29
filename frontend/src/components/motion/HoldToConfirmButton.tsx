import { useEffect, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent } from "react"
import { useReducedMotion } from "motion/react"

interface HoldToConfirmButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  duration?: number
  onConfirm: () => void | Promise<void>
  confirmLabel?: string
}

export function HoldToConfirmButton({
  duration = 1500,
  onConfirm,
  confirmLabel = "Confirmed",
  children,
  className = "",
  ...props
}: HoldToConfirmButtonProps) {
  const [progress, setProgress] = useState(0)
  const [holding, setHolding] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  const started = useRef(0)
  const reduced = useReducedMotion()
  const stop = () => {
    if (timer.current) window.clearInterval(timer.current)
    timer.current = undefined
    setHolding(false)
    setProgress(0)
  }
  const start = () => {
    if (timer.current) return
    setHolding(true)
    started.current = performance.now()
    timer.current = window.setInterval(() => {
      const elapsed = performance.now() - started.current
      const next = Math.min(100, (elapsed / duration) * 100)
      setProgress(next)
      if (next >= 100) {
        if (timer.current) window.clearInterval(timer.current)
        timer.current = undefined
        setHolding(false)
        setProgress(100)
        void onConfirm()
      }
    }, reduced ? duration : 16)
  }
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if ((event.key === " " || event.key === "Enter") && !event.repeat) {
      event.preventDefault()
      start()
    } else if (event.key === "Escape") stop()
  }
  useEffect(() => () => stop(), [])
  const remaining = ((duration * (100 - progress)) / 100 / 1000).toFixed(1)
  return (
    <button
      type="button"
      className={`hold-btn ${className}`}
      onPointerDown={(event) => { event.preventDefault(); start() }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={onKeyDown}
      onKeyUp={stop}
      onBlur={stop}
      aria-label={`${children ? String(children) : "Hold to confirm"}. Hold for ${remaining} seconds.`}
      {...props}
    >
      <span className="hold-fill absolute inset-y-0 left-0" style={{ width: `${progress}%` }} aria-hidden="true" />
      <span className="relative z-10">{holding ? `Hold ${remaining}s...` : progress >= 100 ? confirmLabel : children}</span>
      <span className="sr-only" role="status" aria-live="polite">{holding ? `Holding. ${remaining} seconds remaining.` : progress >= 100 ? confirmLabel : "Hold cancelled."}</span>
    </button>
  )
}
