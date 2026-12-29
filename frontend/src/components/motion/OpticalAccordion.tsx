import { useId, useState, type ReactNode } from "react"

interface OpticalAccordionProps {
  title: string
  children: ReactNode
  defaultOpen?: boolean
  className?: string
}

export function OpticalAccordion({ title, children, defaultOpen = false, className = "" }: OpticalAccordionProps) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className={className}>
      <button type="button" className="btn-action w-full justify-between" aria-expanded={open} aria-controls={id} onClick={() => setOpen((value) => !value)}>
        <span>{title}</span>
        <span aria-hidden="true" style={{ transform: open ? "rotate(45deg)" : "none" }}>+</span>
      </button>
      <div id={id} style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: "grid-template-rows 320ms var(--ease-spring)" }}>
        <div style={{ overflow: "hidden" }}>
          <div style={{ paddingTop: open ? 8 : 0, filter: open ? "blur(0)" : "blur(4px)", transform: open ? "translateY(0)" : "translateY(5px)", transition: "filter 320ms var(--ease-spring), transform 320ms var(--ease-spring)" }}>
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}
