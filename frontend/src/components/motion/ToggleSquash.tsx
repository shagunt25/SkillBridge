import { motion, useReducedMotion } from "motion/react"
import type { MouseEventHandler } from "react"

interface ToggleSquashProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label: string
  className?: string
  disabled?: boolean
  onClick?: MouseEventHandler<HTMLButtonElement>
}

export function ToggleSquash({ checked, onCheckedChange, label, className = "", ...props }: ToggleSquashProps) {
  const reduced = useReducedMotion()
  return (
    <motion.button
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      className={`relative h-7 w-12 rounded-full border ${checked ? "border-cobalt-border bg-cobalt-soft" : "border-border bg-muted"} ${className}`}
      whileTap={reduced ? undefined : { scale: [1.09, 0.91, 1] }}
      animate={reduced ? undefined : { scale: [1.09, 0.91, 1] }}
      transition={{ duration: 0.22, ease: [0.34, 1.56, 0.64, 1] }}
      onClick={() => onCheckedChange(!checked)}
      {...props}
    >
      <motion.span
        className={`absolute top-1 h-5 w-5 rounded-full ${checked ? "bg-cobalt-bright" : "bg-text-secondary"}`}
        animate={{ left: checked ? 25 : 4 }}
        transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
      />
    </motion.button>
  )
}
