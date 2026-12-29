import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { Link } from "react-router-dom"

import { HexPhosphorCanvas } from "@/components/background/HexPhosphorCanvas"

interface AuthStageProps {
  children: ReactNode
  defaultLit?: boolean
  isTracing?: boolean
  maxWidth?: "sm" | "md"
  title: string
  description: string
  footer?: ReactNode
}

export function AuthStage({
  children,
  defaultLit = false,
  isTracing = false,
  maxWidth = "sm",
  title,
  description,
  footer,
}: AuthStageProps) {
  const cardRef = useRef<HTMLElement>(null)
  const pointerFrameRef = useRef<number | undefined>(undefined)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const [isHovering, setIsHovering] = useState(false)
  const [isLocked, setIsLocked] = useState(defaultLit || prefersReducedMotion)

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    const update = () => setPrefersReducedMotion(query.matches)
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      if (!cardRef.current || !(event.target instanceof Node)) return
      if (!cardRef.current.contains(event.target) && !defaultLit && !prefersReducedMotion) {
        setIsLocked(false)
        setIsHovering(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !defaultLit && !prefersReducedMotion) {
        setIsLocked(false)
        setIsHovering(false)
      }
    }
    document.addEventListener("pointerdown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    const handleAuthInteract = () => setIsLocked(true)
    window.addEventListener("skillbridge-auth-interact", handleAuthInteract)
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
      window.removeEventListener("skillbridge-auth-interact", handleAuthInteract)
    }
  }, [defaultLit, prefersReducedMotion])

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (
      event.pointerType !== "mouse" ||
      prefersReducedMotion ||
      window.matchMedia("(pointer: coarse)").matches
    ) return

    const card = event.currentTarget
    const rect = card.getBoundingClientRect()
    if (pointerFrameRef.current !== undefined) cancelAnimationFrame(pointerFrameRef.current)
    pointerFrameRef.current = requestAnimationFrame(() => {
      card.style.setProperty("--mouse-x", `${event.clientX - rect.left}px`)
      card.style.setProperty("--mouse-y", `${event.clientY - rect.top}px`)
    })
  }

  const isLit = defaultLit || prefersReducedMotion || isHovering || isLocked
  const illuminated = isLit ? "true" : "false"
  const pointerActive = isHovering ? "true" : "false"

  return (
    <div
      className="auth-stage relative z-10 min-h-screen w-full flex flex-col items-center justify-center px-4 py-10"
      data-lit={illuminated}
      data-pointer={pointerActive}
    >
      <HexPhosphorCanvas opacity={1} />
      <Link className="auth-home-link fixed top-5 left-5 z-20" to="/" aria-label="Return to SkillBridge home">
        ← Home
      </Link>
      <main id="main-content" tabIndex={-1} className="auth-content relative z-10 flex w-full items-center justify-center">
        <div className={`auth-stage-inner w-full ${maxWidth === "md" ? "max-w-[430px]" : "max-w-[410px]"}`}>
          <div className="light-bar-rig" aria-hidden="true">
            <div className="light-bar-core" />
            <div className="light-bar-wash" />
          </div>
          <section
            ref={cardRef}
            className={`auth-card w-full max-w-[430px] rounded-2xl${isTracing ? " is-tracing" : ""}`}
            data-lit={illuminated}
            data-pointer={pointerActive}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setIsHovering(true)
            }}
            onPointerLeave={() => setIsHovering(false)}
            onPointerMove={handlePointerMove}
            onPointerDown={() => setIsLocked(true)}
            onFocusCapture={() => setIsLocked(true)}
            aria-labelledby="auth-title"
          >
            <div className="cursor-surface-spotlight" aria-hidden="true" />
            <div className="cursor-border-sheen" aria-hidden="true" />
            <div className="top-rim-glow" aria-hidden="true" />
            <div className="card-content p-6 sm:p-8">
              <header className="auth-heading">
                <h1 id="auth-title" className="display-track">{title}</h1>
                <p>{description}</p>
              </header>
              {children}
              {footer ? <footer className="auth-footer">{footer}</footer> : null}
            </div>
          </section>
          {!defaultLit ? (
            <p className="dormant-hint mt-4 flex justify-center" data-visible={illuminated}>
              Hover or click card to illuminate
            </p>
          ) : null}
        </div>
      </main>
    </div>
  )
}
