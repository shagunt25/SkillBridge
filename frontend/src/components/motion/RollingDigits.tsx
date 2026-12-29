import { motion, useReducedMotion } from "motion/react"

interface RollingDigitsProps {
  value: number | string
  suffix?: string
  label?: string
}

export function RollingDigits({ value, suffix = "", label }: RollingDigitsProps) {
  const reduced = useReducedMotion()
  const text = String(value)
  return (
    <span className="rolling-digits inline-flex overflow-hidden align-middle" aria-label={label ?? `${text}${suffix}`} role="text">
      {text.split("").map((digit, index) => (
        <span key={`${index}-${digit}`} className="relative inline-block h-[1.2em] overflow-hidden">
          <motion.span
            className="block"
            initial={reduced ? false : { y: "-100%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay: index * 0.025 }}
          >
            {digit}
          </motion.span>
        </span>
      ))}
      {suffix ? <span>{suffix}</span> : null}
    </span>
  )
}
