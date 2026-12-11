// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { HINT_COST, HIT_DAMAGE, PLAYER_MAX_HP, createBattle } from '../lib/battle'
import { bossForChallenge } from '../lib/bosses'
import type { ClauseEvaluation } from '../lib/clauses'
import { useBattle } from './useBattle'

afterEach(cleanup)

const boss = bossForChallenge(2)

function evaluation({
  hits = 0,
  wrongs = 0,
  missing = 0,
}: {
  hits?: number
  wrongs?: number
  missing?: number
}): ClauseEvaluation {
  const checks = [
    ...Array.from({ length: hits }, () => ({
      type: 'SELECT' as const,
      status: 'hit' as const,
      expected: 'x',
      actual: 'x',
    })),
    ...Array.from({ length: wrongs }, () => ({
      type: 'WHERE' as const,
      status: 'wrong' as const,
      expected: 'x',
      actual: 'y',
    })),
    ...Array.from({ length: missing }, () => ({
      type: 'FROM' as const,
      status: 'missing' as const,
      expected: 'x',
      actual: null,
    })),
  ]
  return { checks, hits, wrongs, missing }
}

describe('useBattle', () => {
  it('resolve com cláusulas certas reduz o HP do boss', () => {
    const { result } = renderHook(() => useBattle(boss))

    act(() => {
      result.current.resolve(evaluation({ hits: 1 }), false, boss)
    })

    expect(result.current.battle.bossHp).toBe(boss.hp - HIT_DAMAGE)
    expect(result.current.lastChecks).toHaveLength(1)
    expect(result.current.damageEvents.some((event) => event.target === 'boss')).toBe(
      true,
    )
  })

  it('resolve com cláusulas erradas reduz o HP do jogador', () => {
    const { result } = renderHook(() => useBattle(boss))

    act(() => {
      result.current.resolve(evaluation({ wrongs: 1 }), false, boss)
    })

    expect(result.current.battle.playerHp).toBe(PLAYER_MAX_HP - boss.attack)
    expect(
      result.current.damageEvents.some((event) => event.target === 'player'),
    ).toBe(true)
  })

  it('hint gasta HP', () => {
    const { result } = renderHook(() => useBattle(boss))
    let used = false

    act(() => {
      used = result.current.hint()
    })

    expect(used).toBe(true)
    expect(result.current.battle.playerHp).toBe(PLAYER_MAX_HP - HINT_COST)
  })

  it('hint devolve false quando não há HP suficiente', () => {
    const { result } = renderHook(() => useBattle(boss))

    for (let i = 0; i < 6; i++) {
      let used = false
      act(() => {
        used = result.current.hint()
      })
      expect(used).toBe(true)
    }

    let denied = true
    act(() => {
      denied = result.current.hint()
    })

    expect(denied).toBe(false)
    expect(result.current.battle.playerHp).toBe(10)
  })

  it('retry restaura os dois lados', () => {
    const { result } = renderHook(() => useBattle(boss))

    act(() => {
      result.current.resolve(evaluation({ hits: 1, wrongs: 1 }), false, boss)
    })
    expect(result.current.battle.bossHp).toBeLessThan(boss.hp)
    expect(result.current.battle.playerHp).toBeLessThan(PLAYER_MAX_HP)

    act(() => {
      result.current.retry(boss)
    })

    expect(result.current.battle).toEqual(createBattle(boss))
    expect(result.current.damageEvents).toEqual([])
    expect(result.current.lastChecks).toEqual([])
  })

  it('resolve devolve o status do turno', () => {
    const { result } = renderHook(() => useBattle(boss))

    let fighting: string | undefined
    act(() => {
      fighting = result.current.resolve(evaluation({ wrongs: 1 }), false, boss)
    })
    expect(fighting).toBe('fighting')

    let victory: string | undefined
    act(() => {
      victory = result.current.resolve(evaluation({ hits: 1 }), true, boss)
    })
    expect(victory).toBe('victory')
  })
})
