/**
 * Regras puras do Boss Battle: dano por cláusula, combo, contra-ataque
 * e os estados de vitória/derrota. A UI só desenha o resultado.
 */

import type { Boss } from './bosses'
import type { ClauseEvaluation } from './clauses'

export const PLAYER_MAX_HP = 100
export const HIT_DAMAGE = 15
export const COMBO_BONUS = 5
export const MAX_COMBO_BONUS = 15
export const HINT_COST = 15
export const CRITICAL_MULTIPLIER = 1.5

export type BattleStatus = 'fighting' | 'victory' | 'defeat'
export type DamageKind = 'hit' | 'counter' | 'critical' | 'finisher'

export interface BattleState {
  bossHp: number
  bossMaxHp: number
  playerHp: number
  playerMaxHp: number
  combo: number
  status: BattleStatus
}

export interface DamageEvent {
  id: string
  target: 'boss' | 'player'
  amount: number
  kind: DamageKind
  label: string
}

export interface TurnResult {
  state: BattleState
  events: DamageEvent[]
}

export function createBattle(boss: Boss, hpBonus = 0): BattleState {
  const maxHp = PLAYER_MAX_HP + hpBonus
  return {
    bossHp: boss.hp,
    bossMaxHp: boss.hp,
    playerHp: maxHp,
    playerMaxHp: maxHp,
    combo: 0,
    status: 'fighting',
  }
}

export function resolveTurn(
  state: BattleState,
  evaluation: ClauseEvaluation,
  correct: boolean,
  boss: Boss,
  hitBonus = 0,
): TurnResult {
  if (state.status !== 'fighting') return { state, events: [] }

  const events: DamageEvent[] = []
  let bossHp = state.bossHp
  let playerHp = state.playerHp
  let combo = 0
  let eventIndex = 0

  for (const check of evaluation.checks) {
    if (check.status === 'hit') {
      combo += 1
      const bonus = Math.min((combo - 1) * COMBO_BONUS, MAX_COMBO_BONUS)
      const amount = HIT_DAMAGE + bonus + hitBonus
      bossHp -= amount
      events.push({
        id: `boss-${eventIndex++}`,
        target: 'boss',
        amount,
        kind: 'hit',
        label: check.type,
      })
    } else if (check.status === 'wrong') {
      combo = 0
      playerHp -= boss.attack
      events.push({
        id: `player-${eventIndex++}`,
        target: 'player',
        amount: boss.attack,
        kind: 'counter',
        label: check.type,
      })
    }
  }

  // Tentativa sem acertos nem erros (query válida mas vazia de cláusulas): o boss ataca.
  if (!correct && evaluation.hits === 0 && evaluation.wrongs === 0) {
    combo = 0
    playerHp -= boss.attack
    events.push({
      id: `player-${eventIndex++}`,
      target: 'player',
      amount: boss.attack,
      kind: 'counter',
      label: 'tentativa vazia',
    })
  }

  if (correct) {
    const finishing = Math.max(bossHp, 0) + 40
    bossHp = 0
    events.push({
      id: `boss-${eventIndex++}`,
      target: 'boss',
      amount: finishing,
      kind: 'finisher',
      label: 'GOLPE FINAL',
    })
  } else if (bossHp < 1) {
    // Dano parcial não mata: o golpe final exige a query certa.
    bossHp = 1
  }

  bossHp = Math.max(0, bossHp)
  playerHp = Math.max(0, playerHp)

  const status: BattleStatus = correct
    ? 'victory'
    : playerHp <= 0
      ? 'defeat'
      : 'fighting'

  return { state: { ...state, bossHp, playerHp, combo, status }, events }
}

export function resolveSyntaxError(state: BattleState, boss: Boss): TurnResult {
  if (state.status !== 'fighting') return { state, events: [] }
  const amount = Math.round(boss.attack * CRITICAL_MULTIPLIER)
  const playerHp = Math.max(0, state.playerHp - amount)
  return {
    state: {
      ...state,
      playerHp,
      combo: 0,
      status: playerHp <= 0 ? 'defeat' : 'fighting',
    },
    events: [
      {
        id: 'syntax-0',
        target: 'player',
        amount,
        kind: 'critical',
        label: 'ERRO DE SINTAXE',
      },
    ],
  }
}

export function spendHint(state: BattleState): BattleState | null {
  if (state.status !== 'fighting' || state.playerHp <= HINT_COST) return null
  return { ...state, playerHp: state.playerHp - HINT_COST }
}
