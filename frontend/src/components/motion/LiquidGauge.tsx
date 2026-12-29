import { RollingDigits } from "./RollingDigits"

interface LiquidGaugeProps {
  value: number
  label?: string
}

export function LiquidGauge({ value, label = "Progress" }: LiquidGaugeProps) {
  const safe = Math.max(0, Math.min(100, value))
  return (
    <div className="liquid-gauge" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safe}>
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true">
        <clipPath id="liquid-clip"><rect x="0" y={80 - safe * 0.8} width="200" height={safe * 0.8} /></clipPath>
        <g clipPath="url(#liquid-clip)">
          <path d="M-20 35 Q20 20 60 35 T140 35 T220 35 V90 H-20Z" fill="#3B82F6" />
          <path d="M-20 42 Q20 28 60 42 T140 42 T220 42 V90 H-20Z" fill="#60A5FA" opacity=".78" />
        </g>
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-semibold"><RollingDigits value={Math.round(safe)} suffix="%" /></span>
    </div>
  )
}
