import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { motion, useReducedMotion } from "motion/react"

interface SearchExpandProps {
  placeholder?: string
  onChange?: (value: string) => void
  className?: string
}

export function SearchExpand({ placeholder = "Search", onChange, className = "" }: SearchExpandProps) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault()
        setOpen(true)
      }
      if (event.key === "Escape" && open) {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])
  useEffect(() => { if (open) inputRef.current?.focus() }, [open])

  const closeIfEmpty = (event: React.FocusEvent<HTMLInputElement>) => {
    if (!event.currentTarget.value) setOpen(false)
  }
  return (
    <search className={`flex justify-end ${className}`}>
      {open ? (
        <motion.input
          ref={inputRef}
          id="search-expand-input"
          type="search"
          className="glass-input max-w-[210px] max-sm:max-w-[150px]"
          aria-label={placeholder}
          aria-controls="search-results"
          placeholder={placeholder}
          initial={reduced ? false : { width: 36, opacity: 0 }}
          animate={{ width: window.matchMedia("(max-width: 639px)").matches ? 150 : 210, opacity: 1 }}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange?.(event.target.value)}
          onBlur={closeIfEmpty}
        />
      ) : (
        <button
          ref={triggerRef}
          type="button"
          className="btn-action h-9 w-9 rounded-full p-0"
          aria-label={`Open ${placeholder}`}
          aria-expanded={open}
          aria-controls="search-expand-input"
          onClick={() => setOpen(true)}
        >
          <span aria-hidden="true">/</span>
        </button>
      )}
    </search>
  )
}
