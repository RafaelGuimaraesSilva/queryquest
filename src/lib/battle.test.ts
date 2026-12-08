import { describe, expect, it } from 'vitest'
import {
  COMBO_BONUS,
  HINT_COST,
  HIT_DAMAGE,
  PLAYER_MAX_HP,
  createBattle,
  resolveSyntaxError,
  resolveTurn,
  spendHint,
} from './battle'
import { bossForChallenge } from './bosses'
import type { ClauseEvaluation } from './clauses'

const boss = bossForChallenge(1)

function evaluation(partial: {
  hits?: number
  wrongs?: number
  missing?: number
}): ClauseEvaluation {
  const checks = [
    ...Array.from({ length: partial.hits ?? 0 }, () => ({
      type: 'SELECT' as const,
      status: 'hit' as const,
      expected: 'x',
      actual: 'x',
    })),
    ...Array.from({ length: partial.wrongs ?? 0 }, () => ({
      type: 'WHERE' as const,
      status: 'wrong' as const,
      expected: 'x',
      actual: 'y',
    })),
    ...Array.from({ length: partial.missing ?? 0 }, () => ({
      type: 'FROM' as const,
      status: 'missing' as const,
      expected: 'x',
      actual: null,
    })),
  ]
  return {
    checks,
    hits: partial.hits ?? 0,
    wrongs: partial.wrongs ?? 0,
    missing: partial.missing ?? 0,
  }
}

describe('createBattle', () => {
  it('começa com os dois lados cheios', () => {
    const battle = createBattle(boss)

    expect(battle).toMatchObject({
      bossHp: boss.hp,
      bossMaxHp: boss.hp,
      playerHp: PLAYER_MAX_HP,
      playerMaxHp: PLAYER_MAX_HP,
      combo: 0,
      status: 'fighting',
    })
  })
})

describe('resolveTurn', () => {
  it('dá dano ao boss por cláusula certa e acumula combo', () => {
    const battle = createBattle(boss)
    const turn = resolveTurn(battle, evaluation({ hits: 2 }), false, boss)

    // primeiro hit: 15; segundo: 15 + COMBO_BONUS
    expect(turn.state.bossHp).toBe(boss.hp - HIT_DAMAGE - (HIT_DAMAGE + COMBO_BONUS))
    expect(turn.state.combo).toBe(2)
    expect(turn.events.filter((event) => event.target === 'boss')).toHaveLength(2)
  })

  it('o boss contra-ataca por cláusula errada', () => {
    const battle = createBattle(boss)
    const turn = resolveTurn(battle, evaluation({ wrongs: 2 }), false, boss)

    expect(turn.state.playerHp).toBe(PLAYER_MAX_HP - boss.attack * 2)
    expect(turn.state.combo).toBe(0)
  })

  it('tentativa sem cláusulas nem acertos leva um ataque do boss', () => {
    const battle = createBattle(boss)
    const turn = resolveTurn(battle, evaluation({}), false, boss)

    expect(turn.state.playerHp).toBe(PLAYER_MAX_HP - boss.attack)
    expect(turn.events).toHaveLength(1)
  })

  it('query correta vence com golpe final, mesmo com contra-ataque no turno', () => {
    const battle = createBattle(boss)
    const turn = resolveTurn(battle, evaluation({ hits: 3, wrongs: 1 }), true, boss)

    expect(turn.state.status).toBe('victory')
    expect(turn.state.bossHp).toBe(0)
    expect(turn.events.at(-1)?.kind).toBe('finisher')
  })

  it('dano parcial não mata o boss', () => {
    const battle = createBattle(boss)
    const turn = resolveTurn(battle, evaluation({ hits: 12 }), false, boss)

    expect(turn.state.bossHp).toBe(1)
    expect(turn.state.status).not.toBe('victory')
  })

  it('zerar o HP do jogador é derrota', () => {
    const nearlyDead = { ...createBattle(boss), playerHp: 5 }
    const turn = resolveTurn(nearlyDead, evaluation({ wrongs: 1 }), false, boss)

    expect(turn.state.playerHp).toBe(0)
    expect(turn.state.status).toBe('defeat')
  })

  it('não age depois do fim da batalha', () => {
    const finished = { ...createBattle(boss), status: 'victory' as const }
    const turn = resolveTurn(finished, evaluation({ hits: 1 }), false, boss)

    expect(turn.state).toBe(finished)
    expect(turn.events).toHaveLength(0)
  })
})

describe('resolveSyntaxError', () => {
  it('causa dano crítico e zera o combo', () => {
    const battle = { ...createBattle(boss), combo: 3 }
    const turn = resolveSyntaxError(battle, boss)

    expect(turn.state.playerHp).toBe(PLAYER_MAX_HP - Math.round(boss.attack * 1.5))
    expect(turn.state.combo).toBe(0)
    expect(turn.events[0]).toMatchObject({ target: 'player', kind: 'critical' })
  })
})

describe('spendHint', () => {
  it('cobra HP pela dica', () => {
    const battle = createBattle(boss)
    const after = spendHint(battle)

    expect(after?.playerHp).toBe(PLAYER_MAX_HP - HINT_COST)
  })

  it('não deixa usar dica sem HP suficiente', () => {
    const low = { ...createBattle(boss), playerHp: HINT_COST }
    expect(spendHint(low)).toBeNull()
  })

  it('não deixa usar dica com a batalha encerrada', () => {
    const finished = { ...createBattle(boss), status: 'defeat' as const }
    expect(spendHint(finished)).toBeNull()
  })
})
