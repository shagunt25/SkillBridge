import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { Link } from "react-router-dom"

interface AuthLayoutProps {
  title: string
  description: string
  children: ReactNode
  defaultLightOn?: boolean
  footer?: ReactNode
}

function isNonMotionDevice() {
  return (
    window.matchMedia("(pointer: coarse)").matches ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

export function AuthLayout({
  title,
  description,
  children,
  defaultLightOn = false,
  footer,
}: AuthLayoutProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLElement>(null)
  const frameRef = useRef<number | undefined>(undefined)
  const cardFrameRef = useRef<number | undefined>(undefined)
  const [isHovered, setIsHovered] = useState(false)
  const [isLocked, setIsLocked] = useState(
    () => defaultLightOn || isNonMotionDevice(),
  )
  const isLit =
    defaultLightOn || isNonMotionDevice() || isHovered || isLocked

  useEffect(() => {
    if (!isLocked) return
    const handlePointerDown = (event: PointerEvent) => {
      if (
        cardRef.current &&
        event.target instanceof Node &&
        !cardRef.current.contains(event.target)
      ) {
        setIsLocked(false)
        setIsHovered(false)
        if (cardRef.current.contains(document.activeElement)) {
          (document.activeElement as HTMLElement | null)?.blur()
        }
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    return () => document.removeEventListener("pointerdown", handlePointerDown)
  }, [isLocked])

  const updateStagePointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (isNonMotionDevice()) return
    const x = event.clientX
    const y = event.clientY
    if (frameRef.current !== undefined) cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      stageRef.current?.style.setProperty("--mx", `${x}px`)
      stageRef.current?.style.setProperty("--my", `${y}px`)
      stageRef.current?.style.setProperty("--spotlight-opacity", "1")
    })
  }

  const updateCardPointer = (event: ReactPointerEvent<HTMLElement>) => {
    if (isNonMotionDevice()) return
    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    const x = event.clientX
    const y = event.clientY
    if (cardFrameRef.current !== undefined) cancelAnimationFrame(cardFrameRef.current)
    cardFrameRef.current = requestAnimationFrame(() => {
      card.style.setProperty("--cx", `${x - rect.left}px`)
      card.style.setProperty("--cy", `${y - rect.top}px`)
    })
  }

  const handlePointerLeave = () => {
    stageRef.current?.style.setProperty("--spotlight-opacity", "0")
  }

  const handleCardEnter = () => setIsHovered(true)
  const handleCardLeave = () => setIsHovered(false)

  const handleFocusCapture = (event: FocusEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) {
      setIsLocked(true)
      setIsHovered(true)
    }
  }

  const handleBlurCapture = (event: FocusEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget
    if (
      nextTarget instanceof Node &&
      event.currentTarget.contains(nextTarget)
    ) {
      return
    }
    if (!defaultLightOn && !isNonMotionDevice()) setIsLocked(false)
  }

  const handleEscape = (event: ReactKeyboardEvent<HTMLElement>) => {
    if (event.key !== "Escape") return
    event.preventDefault()
    setIsLocked(false)
    setIsHovered(false)
    if (cardRef.current?.contains(document.activeElement)) {
      (document.activeElement as HTMLElement | null)?.blur()
    }
  }

  return (
    <div
      ref={stageRef}
      className={`auth-stage ${isLit ? "is-lit" : "is-dormant"}`}
      onPointerMove={updateStagePointer}
      onPointerLeave={handlePointerLeave}
    >
      <div className="auth-grid" aria-hidden="true" />
      <div className="auth-spotlight" aria-hidden="true" />
      <main id="main-content" tabIndex={-1} className="auth-content">
        <div className="architectural-light-wrap" aria-hidden="true">
          <div className="architectural-light-bar" />
          <div className="overhead-bloom" />
        </div>
        <section
          ref={cardRef}
          className="auth-card"
          aria-labelledby="auth-title"
          onPointerEnter={handleCardEnter}
          onPointerLeave={handleCardLeave}
          onPointerMove={updateCardPointer}
          onPointerDown={() => {
            setIsLocked(true)
            setIsHovered(true)
          }}
          onFocusCapture={handleFocusCapture}
          onBlurCapture={handleBlurCapture}
          onKeyDown={handleEscape}
        >
          <div className="auth-card-sheen" aria-hidden="true" />
          <div className="auth-card-inner-wash" aria-hidden="true" />
          <div className="auth-card-top-rim" aria-hidden="true" />
          <div className="auth-card-content">
            <Link className="auth-brand" to="/">
              SkillBridge
            </Link>
            <header className="auth-heading">
              <h1 id="auth-title">{title}</h1>
              <p>{description}</p>
            </header>
            {children}
            {footer ? <footer className="auth-footer">{footer}</footer> : null}
          </div>
        </section>
      </main>
    </div>
  )
}
