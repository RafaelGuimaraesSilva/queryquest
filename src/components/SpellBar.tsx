import { KEYWORDS } from '../lib/challenges'

interface Props {
  active: Set<string>
}

export function SpellBar({ active }: Props) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5"
      role="group"
      aria-label="Runas da query"
    >
      {KEYWORDS.map((kw) => {
        const isActive = active.has(kw)
        return (
          <span
            key={`${kw}-${isActive ? 'on' : 'off'}`}
            className={`qq-rune-active rounded-md border px-2 py-1 font-mono text-[10px] tracking-wider transition-colors duration-150 ${
              isActive
                ? 'border-neon/60 bg-neon/10 text-neon'
                : 'border-line bg-panel-2/60 text-muted/60'
            }`}
          >
            {kw}
          </span>
        )
      })}
    </div>
  )
}
