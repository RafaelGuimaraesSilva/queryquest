import { Check, Star } from 'lucide-react'
import type { Challenge } from '../lib/challenges'
import { SpeedrunTimer } from './SpeedrunTimer'

interface Props {
  challenge: Challenge
  completed: boolean
  elapsedMs: number
  running: boolean
  recordMs: number | null
  recordId: number | null
}

export function ChallengeCard({
  challenge,
  completed,
  elapsedMs,
  running,
  recordMs,
  recordId,
}: Props) {
  return (
    <article className="qq-frame relative overflow-hidden rounded-2xl border border-line bg-panel/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md border border-gold/40 bg-gold/10 px-2 py-0.5 font-display text-[10px] text-gold">
          DESAFIO {challenge.id}
        </span>
        <span
          className="flex items-center gap-0.5 text-gold"
          role="img"
          aria-label={`Dificuldade ${challenge.difficulty} de 3`}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <Star
              key={i}
              className={`size-3 ${
                i < challenge.difficulty ? 'fill-gold' : 'opacity-25'
              }`}
              aria-hidden
            />
          ))}
        </span>
        {completed && (
          <span className="flex items-center gap-1 rounded-md border border-neon/40 bg-neon/10 px-2 py-0.5 font-display text-[10px] text-neon">
            <Check className="size-3" aria-hidden /> DOMINADO
          </span>
        )}
        <SpeedrunTimer
          elapsedMs={elapsedMs}
          running={running}
          recordMs={recordMs}
          recordId={recordId}
        />
      </div>
      <h1 className="qq-title mt-2 text-2xl text-ink sm:text-3xl">
        {challenge.title}
      </h1>
      <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
        {challenge.mission}
      </p>
    </article>
  )
}
