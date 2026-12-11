// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DAILY_BONUS_XP, STORAGE_KEY } from '../lib/progress'
import { useProgress } from './useProgress'

beforeEach(() => {
  localStorage.clear()
})

afterEach(cleanup)

function readStorage() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
}

describe('useProgress', () => {
  it('começa zerado quando não há save', () => {
    const { result } = renderHook(() => useProgress())

    expect(result.current.progress).toEqual({ xp: 0, completed: [] })
    expect(result.current.level).toBe(1)
    expect(result.current.levelProgress).toBe(0)
    expect(result.current.isCompleted(1)).toBe(false)
  })

  it('complete concede o XP uma única vez', () => {
    const { result } = renderHook(() => useProgress())
    let first = false

    act(() => {
      first = result.current.complete(1, 50)
    })

    expect(first).toBe(true)
    expect(result.current.progress).toEqual({ xp: 50, completed: [1] })
    expect(result.current.isCompleted(1)).toBe(true)
  })

  it('não muda nada ao completar o mesmo id de novo', () => {
    const { result } = renderHook(() => useProgress())
    act(() => {
      result.current.complete(1, 50)
    })

    let repeated = true
    act(() => {
      repeated = result.current.complete(1, 50)
    })

    expect(repeated).toBe(false)
    expect(result.current.progress).toEqual({ xp: 50, completed: [1] })
  })

  it('reset zera o progresso', () => {
    const { result } = renderHook(() => useProgress())
    act(() => {
      result.current.complete(1, 50)
    })

    act(() => {
      result.current.reset()
    })

    expect(result.current.progress).toEqual({ xp: 0, completed: [] })
    expect(readStorage()).toEqual({ xp: 0, completed: [] })
  })

  it('persiste o progresso no localStorage', () => {
    const { result } = renderHook(() => useProgress())

    act(() => {
      result.current.complete(2, 120)
    })

    expect(readStorage()).toEqual({ xp: 120, completed: [2] })
  })

  it('carrega o progresso salvo no localStorage', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ xp: 340, completed: [1, 2] }),
    )

    const { result } = renderHook(() => useProgress())

    expect(result.current.progress).toEqual({ xp: 340, completed: [1, 2] })
    expect(result.current.level).toBe(2)
    expect(result.current.levelProgress).toBe(0.7)
  })

  it('claimDailyBonus concede o bônus uma vez por dia', () => {
    const day = new Date('2026-12-11T15:00:00Z')
    const { result } = renderHook(() => useProgress())
    let first = 0

    act(() => {
      first = result.current.claimDailyBonus(day)
    })

    expect(first).toBe(DAILY_BONUS_XP)
    expect(result.current.progress.xp).toBe(DAILY_BONUS_XP)
    expect(readStorage()).toEqual({
      xp: DAILY_BONUS_XP,
      completed: [],
      dailyBonus: { date: '2026-12-11', applied: true },
    })

    let repeated = DAILY_BONUS_XP
    act(() => {
      repeated = result.current.claimDailyBonus(day)
    })

    expect(repeated).toBe(0)
    expect(result.current.progress.xp).toBe(DAILY_BONUS_XP)
  })
})
