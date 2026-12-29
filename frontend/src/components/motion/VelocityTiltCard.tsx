import { useRef, type HTMLAttributes, type PointerEvent as ReactPointerEvent } from "react"
import { useReducedMotion } from "motion/react"

export function VelocityTiltCard({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const tilt = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduced || window.matchMedia("(pointer: coarse)").matches || (event.target as HTMLElement).closest("button,a,input,textarea,select")) {
      if (ref.current) ref.current.style.transform = "perspective(950px) rotateX(0deg) rotateY(0deg)"
      return
    }
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 7
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -7
    if (ref.current) {
      ref.current.style.transform = `perspective(950px) rotateX(${Math.max(-3.5, Math.min(3.5, y))}deg) rotateY(${Math.max(-3.5, Math.min(3.5, x))}deg)`
    }
  }
  const reset = () => { if (ref.current) ref.current.style.transform = "perspective(950px) rotateX(0deg) rotateY(0deg)" }
  return <div ref={ref} className={className} onPointerMove={tilt} onPointerLeave={reset} {...props}>{children}</div>
}
