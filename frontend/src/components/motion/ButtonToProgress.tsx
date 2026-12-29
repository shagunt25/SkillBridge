import { useEffect, type ButtonHTMLAttributes, type RefObject } from "react"

interface ButtonToProgressProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading: boolean
  progress?: number
  parentCardRef?: RefObject<HTMLElement | null>
  tracing?: boolean
  statusLabel?: string
}

export function ButtonToProgress({
  loading,
  progress,
  parentCardRef,
  tracing = false,
  statusLabel = "Working",
  children,
  className = "",
  ...props
}: ButtonToProgressProps) {
  useEffect(() => {
    const card = parentCardRef?.current
    if (card) card.classList.toggle("is-tracing", tracing)
    return () => {
      if (card) card.classList.remove("is-tracing")
    }
  }, [parentCardRef, tracing])
  return (
    <button
      type="button"
      className={`btn-primary ${className}`}
      disabled={loading || props.disabled}
      aria-busy={loading}
      {...props}
    >
      {loading ? (
        <span className="relative block min-w-28" role="status">
          <span>{statusLabel}</span>
          {progress !== undefined ? (
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <span className="block h-full bg-cobalt-bright transition-[width]" style={{ width: `${progress}%` }} />
            </span>
          ) : null}
        </span>
      ) : children}
    </button>
  )
}
