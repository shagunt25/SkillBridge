import { motion, useReducedMotion } from "motion/react"

interface DrawnCheckmarkRowProps {
  label: string
  complete: boolean
  className?: string
}

export function DrawnCheckmarkRow({ label, complete, className = "" }: DrawnCheckmarkRowProps) {
  const reduced = useReducedMotion()
  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <span className="sr-only">{complete ? "Completed: " : "Not completed: "}</span>
      <span className="grid h-5 w-5 shrink-0 place-items-center rounded border" style={{ borderColor: complete ? "#10B981" : "var(--border)", background: complete ? "rgba(16,185,129,.12)" : "transparent" }} aria-hidden="true">
        {complete ? (
          <motion.svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none">
            <motion.path d="M3 8.5l3 3L13 4" stroke="#34D399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={reduced ? false : { pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.32 }} />
          </motion.svg>
        ) : null}
      </span>
      <span className={complete ? "complete-strike min-w-0 break-words" : "min-w-0 break-words"}>{label}</span>
    </div>
  )
}
