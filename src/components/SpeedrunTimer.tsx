import { motion, useReducedMotion } from 'framer-motion'
import { Timer, Trophy } from 'lucide-react'
import { formatTime } from '../lib/speedrun'

interface Props {
  elapsedMs: number
  running: boolean
  recordMs: number | null
  /** muda quando um novo recorde é salvo, disparando a animação sutil */
  recordId: number | null
}

export function SpeedrunTimer({ elapsedMs, running, recordMs, recordId }: Props) {
  const reduce = useReducedMotion()

  return (
    <div className="ml-auto flex items-center gap-1.5">
      <span
        role="timer"
        aria-live="off"
        aria-label={running ? `Cronômetro em andamento: ${formatTime(elapsedMs)}` : `Tempo do desafio: ${formatTime(elapsedMs)}`}
        className={`flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] tabular-nums transition-colors duration-200 ${
          running
            ? 'border-neon/50 bg-neon/10 text-neon'
            : 'border-line bg-panel-2/70 text-muted'
        }`}
      >
        <Timer className="size-3" aria-hidden />
        {running && (
          <span className="qq-timer-dot size-1.5 rounded-full bg-neon" aria-hidden />
        )}
        <span>{formatTime(elapsedMs)}</span>
      </span>

      {recordMs !== null && (
        <motion.span
          key={recordId ?? 'record'}
          initial={reduce ? false : { scale: 0.8, opacity: 0.5 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 480, damping: 24 }}
          aria-label={`Recorde do desafio: ${formatTime(recordMs)}`}
          className="flex items-center gap-1 rounded-md border border-gold/40 bg-gold/10 px-2 py-0.5 font-mono text-[11px] tabular-nums text-gold"
        >
          <Trophy className="size-3" aria-hidden />
          <span>{formatTime(recordMs)}</span>
        </motion.span>
      )}
    </div>
  )
}
