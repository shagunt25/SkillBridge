import { useEffect, useRef, type ReactNode } from "react"
import { motion, useReducedMotion } from "motion/react"

interface OriginAwareMenuProps {
  open: boolean
  onClose?: () => void
  triggerRef?: React.RefObject<HTMLButtonElement | null>
  children: ReactNode
  className?: string
}

export function OriginAwareMenu({ open, onClose, triggerRef, children, className = "" }: OriginAwareMenuProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!open) return
    const first = ref.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")
    first?.focus()

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (!ref.current?.contains(target) && !triggerRef?.current?.contains(target)) onClose?.()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        onClose?.()
        triggerRef?.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open, onClose, triggerRef])

  if (!open) return null
  return (
    <motion.div
      ref={ref}
      className={`origin-menu glass-card ${className}`}
      role="menu"
      style={{ transformOrigin: "top right" }}
      initial={reduced ? false : { opacity: 0, scale: 0.92, y: -6, filter: "blur(5px)" }}
      animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
