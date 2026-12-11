import { useState } from 'react'
import type { BossVisualState } from '../components/BossSprite'
import {
  createBattle,
  resolveSyntaxError,
  resolveTurn,
  spendHint,
  type BattleState,
  type DamageEvent,
} from '../lib/battle'
import type { Boss } from '../lib/bosses'
import type { ClauseCheck, ClauseEvaluation } from '../lib/clauses'
import type { RelicBonuses } from '../lib/relics'

const NO_BONUSES: RelicBonuses = { hpBonus: 0, hitBonus: 0 }

export interface UseBattle {
  battle: BattleState
  damageEvents: DamageEvent[]
  lastChecks: ClauseCheck[]
  bossState: BossVisualState
  /** aplica um turno a partir da avaliação das cláusulas */
  resolve: (
    evaluation: ClauseEvaluation,
    correct: boolean,
    boss: Boss,
  ) => BattleState['status']
  /** turno de erro de sintaxe (dano crítico) */
  fail: (boss: Boss) => BattleState['status']
  /** gasta HP por uma dica; devolve false se não deu */
  hint: () => boolean
  /** reinicia a luta com o boss cheio */
  retry: (boss: Boss) => void
  /** alias de retry, usado ao trocar de desafio */
  reset: (boss: Boss) => void
}

export function useBattle(
  boss: Boss,
  bonuses: RelicBonuses = NO_BONUSES,
): UseBattle {
  const [battle, setBattle] = useState<BattleState>(() =>
    createBattle(boss, bonuses.hpBonus),
  )
  const [damageEvents, setDamageEvents] = useState<DamageEvent[]>([])
  const [lastChecks, setLastChecks] = useState<ClauseCheck[]>([])
  const [bossState, setBossState] = useState<BossVisualState>('idle')

  function animate(turn: { state: BattleState; events: DamageEvent[] }) {
    if (turn.state.status === 'victory') {
      setBossState('dead')
      return
    }
    const bossWasHit = turn.events.some((event) => event.target === 'boss')
    const playerWasHit = turn.events.some((event) => event.target === 'player')
    setBossState(bossWasHit ? 'hit' : playerWasHit ? 'attack' : 'idle')
    window.setTimeout(() => setBossState('idle'), 700)
  }

  function resolve(
    evaluation: ClauseEvaluation,
    correct: boolean,
    currentBoss: Boss,
  ) {
    const turn = resolveTurn(battle, evaluation, correct, currentBoss, bonuses.hitBonus)
    setBattle(turn.state)
    setDamageEvents(turn.events)
    setLastChecks(evaluation.checks)
    animate(turn)
    return turn.state.status
  }

  function fail(currentBoss: Boss) {
    const turn = resolveSyntaxError(battle, currentBoss)
    setBattle(turn.state)
    setDamageEvents(turn.events)
    setLastChecks([])
    animate(turn)
    return turn.state.status
  }

  function hint(): boolean {
    const next = spendHint(battle)
    if (!next) return false
    setBattle(next)
    return true
  }

  function retry(currentBoss: Boss) {
    setBattle(createBattle(currentBoss, bonuses.hpBonus))
    setDamageEvents([])
    setLastChecks([])
    setBossState('idle')
  }

  return {
    battle,
    damageEvents,
    lastChecks,
    bossState,
    resolve,
    fail,
    hint,
    retry,
    reset: retry,
  }
}
