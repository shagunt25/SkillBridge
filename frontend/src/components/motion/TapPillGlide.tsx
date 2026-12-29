import type { ButtonHTMLAttributes } from "react"
import { motion, useReducedMotion } from "motion/react"

interface TapPillGlideProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active: boolean
  layoutId?: string
  locked?: boolean
  tooltip?: string
}

export function TapPillGlide({
  active,
  layoutId,
  locked = false,
  tooltip,
  disabled,
  children,
  ...props
}: TapPillGlideProps) {
  const reduced = useReducedMotion()
  return (
    <span className="relative inline-flex" title={locked ? tooltip : undefined}>
      {active ? (
        <motion.span
          layoutId={layoutId}
          className="absolute inset-0 rounded-full border border-cobalt-border bg-cobalt-soft"
          transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
          aria-hidden="true"
        />
      ) : null}
      <button
        type="button"
        className="relative z-10 px-3 py-2"
        aria-pressed={active}
        disabled={disabled || locked}
        {...props}
      >
        {children}
      </button>
    </span>
  )
}
