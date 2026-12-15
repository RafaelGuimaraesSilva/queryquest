import type { CSSProperties } from 'react'
import type { BattleState, DamageEvent } from '../lib/battle'
import type { Boss } from '../lib/bosses'
import type { ClauseCheck } from '../lib/clauses'
import { BossSprite, type BossVisualState } from './BossSprite'
import { HpBar } from './HpBar'

const STATUS_ICON: Record<ClauseCheck['status'], string> = {
  hit: '✓',
  wrong: '✗',
  missing: '…',
}

const STATUS_CLASS: Record<ClauseCheck['status'], string> = {
  hit: 'border-neon/50 bg-neon/10 text-neon',
  wrong: 'border-rose/50 bg-rose/10 text-rose',
  missing: 'border-line bg-panel-2/60 text-muted',
}

interface Props {
  boss: Boss
  battle: BattleState
  events: DamageEvent[]
  checks: ClauseCheck[]
  bossState: BossVisualState
  /** muda a cada turno; reinicia as animações de faísca/golpe final */
  turnId?: number
  onRetry: () => void
}

export function BossArena({
  boss,
  battle,
  events,
  checks,
  bossState,
  turnId = 0,
  onRetry,
}: Props) {
  const bossEvents = events.filter((event) => event.target === 'boss')
  const playerEvents = events.filter((event) => event.target === 'player')
  const hitSparks = bossEvents.filter((event) => event.kind === 'hit')
  const finisher = events.some((event) => event.kind === 'finisher')
  const bossDamage = bossEvents.reduce((total, event) => total + event.amount, 0)
  const playerDamage = playerEvents.reduce(
    (total, event) => total + event.amount,
    0,
  )
  const announcement = [
    bossDamage > 0 ? `Boss levou ${bossDamage} de dano` : null,
    playerDamage > 0 ? `Você levou ${playerDamage} de dano` : null,
  ]
    .filter(Boolean)
    .join(', ')
  const mismatches = checks.filter((check) => check.status !== 'hit')
  const style = { '--boss-accent': boss.accent } as CSSProperties

  return (
    <div
      className="qq-frame relative overflow-hidden rounded-2xl border border-line bg-panel/70 p-4"
      style={style}
    >
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {finisher && (
        <span key={`finisher-${turnId}`} className="qq-finisher-text" aria-hidden>
          GOLPE FINAL
        </span>
      )}

      <div className="qq-plaque">
        ARENA · DESAFIO {boss.id}
      </div>

      <div className="mt-2 flex items-center gap-4">
        <div className="relative shrink-0">
          <BossSprite accent={boss.accent} state={bossState} finisher={finisher} />
          {hitSparks.map((event, i) => (
            <span
              key={`spark-${turnId}-${event.id}`}
              className="qq-spark"
              style={{ animationDelay: `${i * 120}ms` }}
              aria-hidden
            />
          ))}
          {bossEvents.map((event, i) => (
            <span
              key={`slash-${event.id}`}
              className="qq-slash"
              style={{ animationDelay: `${i * 160}ms` }}
              aria-hidden
            />
          ))}
          {bossEvents.map((event, i) => (
            <span
              key={event.id}
              className="qq-damage qq-damage--boss"
              style={{ animationDelay: `${i * 160}ms` }}
            >
              -{event.amount}
            </span>
          ))}
        </div>

        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <div
              className="truncate font-sans text-lg font-bold leading-tight tracking-tight"
              style={{ color: boss.accent }}
            >
              {boss.name}
            </div>
            <div className="font-display text-[9px] uppercase tracking-[0.16em] text-muted">
              {boss.epithet}
            </div>
          </div>

          <HpBar
            label="HP do boss"
            current={battle.bossHp}
            max={battle.bossMaxHp}
            color={boss.accent}
          />

          <div className="relative">
            <HpBar
              label="Seu HP"
              current={battle.playerHp}
              max={battle.playerMaxHp}
              color="#fb7185"
            />
            {playerEvents.map((event, i) => (
              <span
                key={event.id}
                className="qq-damage qq-damage--player"
                style={{ animationDelay: `${i * 160}ms` }}
              >
                -{event.amount}
              </span>
            ))}
          </div>

          <div className="flex h-5 items-center justify-between gap-2">
            <span className="truncate text-[10px] italic text-muted">
              “{battle.status === 'victory' ? boss.defeat : boss.quote}”
            </span>
            {battle.combo > 1 && (
              <span
                key={battle.combo}
                aria-label={`Combo x${battle.combo}`}
                className="qq-combo shrink-0 rounded-full border border-gold/50 bg-gold/10 px-2 py-0.5 font-display text-[10px] text-gold"
              >
                COMBO x{battle.combo}
              </span>
            )}
          </div>
        </div>
      </div>

      {checks.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1" aria-label="Avaliação das cláusulas">
          {checks.map((check, i) => (
            <span
              key={`${check.type}-${i}`}
              className={`rounded border px-1.5 py-0.5 font-mono text-[9px] ${STATUS_CLASS[check.status]}`}
            >
              {check.type} {STATUS_ICON[check.status]}
            </span>
          ))}
        </div>
      )}

      {mismatches.length > 0 && (
        <ul className="mt-2 space-y-1" aria-label="Detalhes das cláusulas">
          {mismatches.slice(0, 4).map((check, i) => (
            <li
              key={`${check.type}-detail-${i}`}
              className="rounded border border-line/70 bg-panel-2/40 px-2 py-1 font-mono text-[9px] leading-relaxed"
            >
              <span className={check.status === 'missing' ? 'text-muted' : 'text-rose'}>
                {check.type}
              </span>
              <span className="text-muted"> esperado: </span>
              <span className="break-all text-neon/80">{check.expected}</span>
              {check.actual ? (
                <>
                  <span className="text-muted"> · você: </span>
                  <span className="break-all text-rose/90">{check.actual}</span>
                </>
              ) : (
                <span className="text-muted"> · não encontrado</span>
              )}
            </li>
          ))}
        </ul>
      )}

      {battle.status !== 'fighting' && (
        <div
          className={`mt-3 flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
            battle.status === 'victory'
              ? 'border-neon/40 bg-neon/10'
              : 'border-rose/40 bg-rose/10'
          }`}
        >
          <span
            className={`font-display text-xs ${
              battle.status === 'victory' ? 'text-neon' : 'text-rose'
            }`}
          >
            {battle.status === 'victory'
              ? 'VITÓRIA! O boss caiu.'
              : 'VOCÊ CAIU! Tente outra vez.'}
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="qq-btn rounded-md border border-line bg-panel px-2 py-1 font-display text-[10px] text-ink hover:bg-panel-2"
          >
            {battle.status === 'victory' ? 'LUTAR DE NOVO' : 'RENASCER'}
          </button>
        </div>
      )}
    </div>
  )
}
