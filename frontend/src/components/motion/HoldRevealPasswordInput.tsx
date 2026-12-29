import { useRef, useState, type InputHTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import { Eye, EyeOff } from "lucide-react"

export function HoldRevealPasswordInput({ className = "", id, "aria-describedby": describedBy, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const [revealed, setRevealed] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const reveal = () => setRevealed(true)
  const mask = () => setRevealed(false)
  const onKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault()
      reveal()
    }
  }
  const onKeyUp = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (event.key === " " || event.key === "Enter") mask()
  }
  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.preventDefault()
    reveal()
  }
  return (
    <div className="relative">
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
        className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md"
        aria-label={revealed ? "Password is revealed while held" : "Hold to reveal password"}
        onPointerDown={onPointerDown}
        onPointerUp={mask}
        onPointerLeave={mask}
        onPointerCancel={mask}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onBlur={mask}
      >
        {revealed ? <Eye aria-hidden="true" size={18} /> : <EyeOff aria-hidden="true" size={18} />}
      </button>
    </div>
  )
}
