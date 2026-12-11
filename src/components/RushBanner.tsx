import { Swords } from 'lucide-react'
import { formatTime } from '../lib/speedrun'
import type { RushState } from '../lib/rush'

interface Props {
  rush: RushState
  elapsedMs: number
  recordMs: number | null
  total: number
  onStart: () => void
  onAbort: () => void
}

export function RushBanner({ rush, elapsedMs, recordMs, total, onStart, onAbort }: Props) {
  if (!rush.active) {
    return (
      <button
        type="button"
        onClick={onStart}
        className="qq-btn flex w-full items-center justify-center gap-2 rounded-xl border border-rose/40 bg-rose/5 px-3 py-2 font-display text-[10px] tracking-wider text-rose hover:bg-rose/10"
      >
        <Swords className="size-3.5" aria-hidden /> BOSS RUSH
        {recordMs !== null && (
          <span className="font-mono text-[9px] text-muted">
            · recorde {formatTime(recordMs)}
          </span>
        )}
      </button>
    )
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-rose/40 bg-rose/5 px-3 py-2">
      <span className="font-display text-[10px] tracking-wider text-rose">
        BOSS RUSH · {rush.defeated}/{total}
      </span>
      <span className="font-mono text-xs text-ink">{formatTime(elapsedMs)}</span>
      <button
        type="button"
        onClick={onAbort}
        className="rounded-md border border-line px-2 py-1 font-display text-[9px] text-muted transition-colors duration-150 hover:text-rose"
      >
        ABORTAR
      </button>
    </div>
  )
}
