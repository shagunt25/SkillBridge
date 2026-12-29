import { useEffect, useRef } from "react"

interface HexPhosphorCanvasProps {
  opacity?: number
  className?: string
}

interface HexCell {
  cx: number
  cy: number
  glow: number
}

const HEX_R = 20
const HEX_W = Math.sqrt(3) * HEX_R
const HEX_V = 30

export function HexPhosphorCanvas({
  opacity = 1,
  className,
}: HexPhosphorCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const context = canvas.getContext("2d")
    if (!context) return

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const coarseQuery = window.matchMedia("(pointer: coarse)")
    let width = 0
    let height = 0
    let frame = 0
    let lastTs = performance.now()
    let cursorX = -1000
    let cursorY = -1000
    let trailX = -1000
    let trailY = -1000
    let cells: HexCell[] = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)

      cells = []
      for (let row = -1, cy = -HEX_R; cy < height + HEX_R; row += 1, cy += HEX_V) {
        const offset = row % 2 === 0 ? 0 : HEX_W / 2
        for (let cx = -HEX_W + offset; cx < width + HEX_W; cx += HEX_W) {
          cells.push({ cx, cy, glow: 0 })
        }
      }
    }

    const onMove = (event: PointerEvent) => {
      if (coarseQuery.matches || reducedQuery.matches || window.innerWidth < 640) return
      cursorX = event.clientX
      cursorY = event.clientY
    }
    const onLeave = () => {
      cursorX = -1000
      cursorY = -1000
    }

    const drawHex = (cx: number, cy: number) => {
      context.beginPath()
      for (let i = 0; i < 6; i += 1) {
        const angle = (Math.PI / 3) * i - Math.PI / 2
        const x = cx + HEX_R * Math.cos(angle)
        const y = cy + HEX_R * Math.sin(angle)
        if (i === 0) context.moveTo(x, y)
        else context.lineTo(x, y)
      }
      context.closePath()
    }

    const render = (now: number) => {
      const dt = Math.min(50, now - lastTs)
      lastTs = now
      context.clearRect(0, 0, width, height)

      if (!coarseQuery.matches && !reducedQuery.matches && width >= 640) {
        const lerp = 0.14
        trailX += (cursorX - trailX) * lerp
        trailY += (cursorY - trailY) * lerp

        const halo = context.createRadialGradient(trailX, trailY, 0, trailX, trailY, 300)
        halo.addColorStop(0, `rgba(59, 130, 246, ${0.09 * opacity})`)
        halo.addColorStop(0.48, `rgba(59, 130, 246, ${0.02 * opacity})`)
        halo.addColorStop(0.76, "rgba(59, 130, 246, 0)")
        halo.addColorStop(1, "rgba(59, 130, 246, 0)")
        context.fillStyle = halo
        context.fillRect(trailX - 300, trailY - 300, 600, 600)

        const decayStep = dt / 1400
        for (const cell of cells) {
          const d = Math.hypot(cell.cx - trailX, cell.cy - trailY)
          if (d < HEX_R * 1.25) {
            cell.glow = 1
          } else if (d < 88) {
            cell.glow = Math.max(cell.glow, (1 - d / 88) * 0.55)
          } else if (cell.glow > 0) {
            cell.glow = Math.max(0, cell.glow - decayStep)
          }
        }
      } else if (reducedQuery.matches) {
        for (const cell of cells) cell.glow = 0
      }

      for (const cell of cells) {
        drawHex(cell.cx, cell.cy)
        if (cell.glow > 0.015) {
          context.fillStyle = `rgba(59, 130, 246, ${cell.glow * 0.20 * opacity})`
          context.strokeStyle = `rgba(96, 165, 250, ${(0.075 + cell.glow * 0.58) * opacity})`
          context.lineWidth = 1
          context.fill()
          context.stroke()
        } else {
          context.fillStyle = "transparent"
          context.strokeStyle = `rgba(148, 163, 184, ${0.065 * opacity})`
          context.lineWidth = 1
          context.stroke()
        }
      }

      frame = window.requestAnimationFrame(render)
    }

    resize()
    window.addEventListener("resize", resize)
    window.addEventListener("pointermove", onMove)
    document.documentElement.addEventListener("pointerleave", onLeave)
    frame = window.requestAnimationFrame(render)

    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      window.removeEventListener("pointermove", onMove)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [opacity])

  return (
    <canvas
      ref={canvasRef}
      className={className ?? "hex-phosphor-canvas"}
      aria-hidden="true"
    />
  )
}
