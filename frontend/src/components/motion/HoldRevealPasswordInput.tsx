import { useEffect, useRef, useState, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import { Eye, EyeOff } from "lucide-react"

export function HoldRevealPasswordInput({ className = "", id, "aria-describedby": describedBy, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const [revealed, setRevealed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const fallbackTimerRef = useRef<number | undefined>(undefined)
  const reveal = () => setRevealed(true)
  const illuminateAuthStage = () => {
    window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(".auth-stage")?.setAttribute("data-lit", "true")
    })
  }
  const mask = () => {
    if (fallbackTimerRef.current !== undefined) window.clearTimeout(fallbackTimerRef.current)
    fallbackTimerRef.current = undefined
    setRevealed(false)
  }
  useEffect(() => {
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") mask()
    }
    const visibility = () => {
      if (document.hidden) mask()
    }
    window.addEventListener("blur", mask)
    window.addEventListener("keydown", escape)
    document.addEventListener("visibilitychange", visibility)
    return () => {
      window.removeEventListener("blur", mask)
      window.removeEventListener("keydown", escape)
      document.removeEventListener("visibilitychange", visibility)
      if (fallbackTimerRef.current !== undefined) window.clearTimeout(fallbackTimerRef.current)
    }
  }, [])
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      illuminateAuthStage()
      window.dispatchEvent(new CustomEvent("skillbridge-auth-interact"))
      reveal()
    }
  }
  const onKeyUp = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") mask()
  }
  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture?.(event.pointerId)
    illuminateAuthStage()
    window.dispatchEvent(new CustomEvent("skillbridge-auth-interact"))
    reveal()
  }
  const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return
    reveal()
    fallbackTimerRef.current = window.setTimeout(mask, 1200)
  }
  return (
    <div className="password-reveal-wrap relative w-full">
      <input
        ref={inputRef}
        id={id}
        type={revealed ? "text" : "password"}
        className={`glass-input pr-12 ${className}`}
        aria-describedby={describedBy}
        onBlur={mask}
        {...props}
      />
      <button
        type="button"
        className="password-reveal-button absolute right-0 top-1/2 z-30 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-r-[10px] text-zinc-300"
        aria-label={revealed ? "Password is revealed while held" : "Hold to reveal password"}
        onPointerDown={onPointerDown}
        onPointerUp={mask}
        onPointerLeave={mask}
        onPointerCancel={mask}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={mask}
        onClick={onClick}
      >
        {revealed ? <Eye aria-hidden="true" size={18} /> : <EyeOff aria-hidden="true" size={18} />}
      </button>
    </div>
  )
}
