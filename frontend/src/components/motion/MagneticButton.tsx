import { useEffect, useRef, type ButtonHTMLAttributes, type PointerEvent as ReactPointerEvent } from "react"
import { useReducedMotion } from "motion/react"

export function MagneticButton({ children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const ref = useRef<HTMLButtonElement>(null)
  const reduced = useReducedMotion()
  const coarse = useRef(false)
  useEffect(() => {
    coarse.current = window.matchMedia("(pointer: coarse)").matches
  }, [])

  const move = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (reduced || coarse.current || !ref.current) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = Math.max(-5, Math.min(5, (event.clientX - rect.left - rect.width / 2) * 0.12))
    const y = Math.max(-4, Math.min(4, (event.clientY - rect.top - rect.height / 2) * 0.12))
    ref.current.style.transform = `translate(${x}px, ${y}px)`
  }
  const reset = () => { if (ref.current) ref.current.style.transform = "translate(0, 0)" }

  return (
    <button ref={ref} type="button" className={`btn-action ${className}`} onPointerMove={move} onPointerLeave={reset} onBlur={reset} {...props}>
      {children}
    </button>
  )
}
