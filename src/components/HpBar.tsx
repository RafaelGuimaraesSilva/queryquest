interface Props {
  label: string
  current: number
  max: number
  color: string
}

export function HpBar({ label, current, max, color }: Props) {
  const safeCurrent = Math.max(0, current)
  const ratio = max > 0 ? Math.max(0, Math.min(1, safeCurrent / max)) : 0

  return (
    <div>
      <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
        <span className="text-muted">{label}</span>
        <span style={{ color }}>
          {safeCurrent}/{max}
        </span>
      </div>
      <div
        className="relative mt-1 h-2.5 overflow-hidden rounded-full border border-line bg-panel-2"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={safeCurrent}
      >
        <div
          className="qq-hp-fill h-full w-full rounded-full"
          style={{ backgroundColor: color, transform: `scaleX(${ratio})` }}
        />
        <div className="qq-hp-segments pointer-events-none absolute inset-0" aria-hidden />
      </div>
    </div>
  )
}
