import type { ReactNode } from "react"

interface SkeletonHandoffProps {
  show: boolean
  children: ReactNode
  className?: string
  label?: string
}

export function SkeletonHandoff({ show, children, className = "", label = "Loading content" }: SkeletonHandoffProps) {
  return (
    <div aria-busy={show}>
      <span className="sr-only" role="status" aria-live="polite">{show ? label : "Content loaded"}</span>
      {show ? <div className={`motion-skeleton ${className}`} aria-hidden="true" /> : <div style={{ filter: "blur(0px)", opacity: 1 }}>{children}</div>}
    </div>
  )
}
