import { Swords } from 'lucide-react'
import { XP_PER_LEVEL } from '../lib/progress'
import { SoundToggle } from './SoundToggle'

interface Props {
  level: number
  levelProgress: number
  xp: number
  xpGain: { amount: number; id: number } | null
  muted: boolean
  onToggleMute: () => void
}

export function Header({
  level,
  levelProgress,
  xp,
  xpGain,
  muted,
  onToggleMute,
}: Props) {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-bg">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5">
        <span className="font-display text-2xl leading-none tracking-tight text-ink">
          Query<span className="text-gold">Quest</span>
          <span className="qq-caret" aria-hidden />
        </span>
        <span className="hidden items-center gap-1 font-display text-[10px] tracking-wider text-muted sm:flex">
          <Swords className="size-3 text-gold" aria-hidden /> APRENDA SQL JOGANDO
        </span>
        <div className="ml-auto flex items-center gap-3">
          <div className="relative">
            <span className="rounded-md border border-gold/40 bg-gold/10 px-2 py-1 font-display text-xs text-gold">
              Nv. {level}
            </span>
            {xpGain && (
              <span
                key={xpGain.id}
                className="qq-float-up absolute -top-7 right-0 whitespace-nowrap font-display text-xs text-neon"
              >
                +{xpGain.amount} XP
              </span>
            )}
          </div>
          <div className="h-2 w-24 overflow-hidden bg-panel-2 sm:w-40">
            <div
              className="qq-xp-fill qq-xp-stripes h-full w-full"
              style={{ transform: `scaleX(${levelProgress})` }}
              role="progressbar"
              aria-label={`Progresso de XP no nível ${level}`}
              aria-valuemin={0}
              aria-valuemax={XP_PER_LEVEL}
              aria-valuenow={xp % XP_PER_LEVEL}
              aria-valuetext={`${xp % XP_PER_LEVEL} de ${XP_PER_LEVEL} XP para o próximo nível`}
            />
          </div>
          <span className="font-mono text-[11px] text-muted">{xp} XP</span>
          <SoundToggle muted={muted} onToggle={onToggleMute} />
        </div>
      </div>
    </header>
  )
}
