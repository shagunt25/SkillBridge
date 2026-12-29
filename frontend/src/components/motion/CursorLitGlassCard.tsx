import { useEffect, useRef, type HTMLAttributes, type PointerEvent as ReactPointerEvent } from "react"

export function CursorLitGlassCard({ children, className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const media = window.matchMedia("(pointer: coarse)")
    if (media.matches) return
  }, [])

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (window.innerWidth < 640 || window.matchMedia("(pointer: coarse)").matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    ref.current?.style.setProperty("--mx", `${x}px`)
    ref.current?.style.setProperty("--my", `${y}px`)
    ref.current?.classList.toggle("rim-near", x >= -140 && y >= -140 && x <= rect.width + 140 && y <= rect.height + 140)
  }
  const onPointerLeave = () => ref.current?.classList.remove("rim-near")
  return (
    <div ref={ref} className={`glass-card ${className}`} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} {...props}>
      {children}
    </div>
  )
}
