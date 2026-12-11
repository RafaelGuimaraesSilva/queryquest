import { describe, expect, it } from 'vitest'
import {
  completeChallenge,
  DAILY_BONUS_XP,
  dayKey,
  grantDailyBonus,
  grantXp,
  hasDailyBonus,
  isChallengeCompleted,
  levelFromXp,
  loadProgress,
  progressWithinLevel,
  saveProgress,
  STORAGE_KEY,
} from './progress'

function makeStorage(): Storage {
  const items = new Map<string, string>()
  return {
    get length() {
      return items.size
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => {
      items.delete(key)
    },
    setItem: (key, value) => {
      items.set(key, String(value))
    },
  }
}

describe('progress', () => {
  it('começa do zero quando não há save', () => {
    expect(loadProgress(makeStorage())).toEqual({ xp: 0, completed: [] })
  })

  it('lê um save válido do localStorage', () => {
    const storage = makeStorage()
    storage.setItem(STORAGE_KEY, JSON.stringify({ xp: 340, completed: [1, 2] }))

    expect(loadProgress(storage)).toEqual({ xp: 340, completed: [1, 2] })
  })

  it('recupera o progresso de um save corrompido', () => {
    const storage = makeStorage()
    storage.setItem(STORAGE_KEY, '{not json')

    expect(loadProgress(storage)).toEqual({ xp: 0, completed: [] })
  })

  it('ignora um save com formato inesperado', () => {
    const storage = makeStorage()
    storage.setItem(STORAGE_KEY, JSON.stringify({ xp: 'muito', completed: 'nenhum' }))

    expect(loadProgress(storage)).toEqual({ xp: 0, completed: [] })
  })

  it('salva o progresso no localStorage', () => {
    const storage = makeStorage()
    saveProgress({ xp: 200, completed: [1] }, storage)

    expect(storage.getItem(STORAGE_KEY)).toBe(
      JSON.stringify({ xp: 200, completed: [1] }),
    )
  })

  it('não quebra sem storage disponível', () => {
    expect(loadProgress(null)).toEqual({ xp: 0, completed: [] })
    expect(() => saveProgress({ xp: 10, completed: [] }, null)).not.toThrow()
  })

  it('calcula o nível a cada 200 XP', () => {
    expect(levelFromXp(0)).toBe(1)
    expect(levelFromXp(199)).toBe(1)
    expect(levelFromXp(200)).toBe(2)
    expect(levelFromXp(450)).toBe(3)
  })

  it('calcula a fração de XP dentro do nível', () => {
    expect(progressWithinLevel(0)).toBe(0)
    expect(progressWithinLevel(100)).toBe(0.5)
    expect(progressWithinLevel(200)).toBe(0)
    expect(progressWithinLevel(250)).toBe(0.25)
  })

  it('conclui um desafio somando XP uma única vez', () => {
    const progress = completeChallenge({ xp: 0, completed: [] }, 1, 50)

    expect(progress).toEqual({ xp: 50, completed: [1] })
    expect(isChallengeCompleted(progress, 1)).toBe(true)

    const repeated = completeChallenge(progress, 1, 50)
    expect(repeated).toBe(progress)
    expect(repeated.xp).toBe(50)
  })

  it('grantXp soma XP sem mexer nos desafios', () => {
    expect(grantXp({ xp: 10, completed: [1] }, 25)).toEqual({
      xp: 35,
      completed: [1],
    })
  })

  it('grantXp ignora valores não positivos', () => {
    const progress = { xp: 10, completed: [] }
    expect(grantXp(progress, 0)).toBe(progress)
    expect(grantXp(progress, -5)).toBe(progress)
  })

  it('concede o bônus diário uma vez por dia', () => {
    const day = new Date('2026-12-11T15:00:00Z')
    const progress = grantDailyBonus({ xp: 0, completed: [] }, day)

    expect(progress).toEqual({
      xp: DAILY_BONUS_XP,
      completed: [],
      dailyBonus: { date: '2026-12-11', applied: true },
    })
    expect(hasDailyBonus(progress, day)).toBe(true)

    const repeated = grantDailyBonus(progress, day)
    expect(repeated).toBe(progress)
    expect(repeated.xp).toBe(DAILY_BONUS_XP)
  })

  it('concede o bônus de novo no dia seguinte', () => {
    const day = new Date('2026-12-11T15:00:00Z')
    const tomorrow = new Date('2026-12-12T09:00:00Z')
    const first = grantDailyBonus({ xp: 0, completed: [] }, day)
    const next = grantDailyBonus(first, tomorrow)

    expect(next.xp).toBe(DAILY_BONUS_XP * 2)
    expect(next.dailyBonus).toEqual({ date: '2026-12-12', applied: true })
    expect(hasDailyBonus(next, day)).toBe(false)
  })

  it('deriva a chave do dia em UTC', () => {
    expect(dayKey(new Date('2026-12-11T23:59:00Z'))).toBe('2026-12-11')
    expect(dayKey(new Date('2026-12-12T00:01:00Z'))).toBe('2026-12-12')
  })

  it('preserva o bônus diário ao completar um desafio', () => {
    const day = new Date('2026-12-11T15:00:00Z')
    const progress = grantDailyBonus({ xp: 0, completed: [] }, day)
    const completed = completeChallenge(progress, 1, 60)

    expect(completed.xp).toBe(DAILY_BONUS_XP + 60)
    expect(completed.completed).toEqual([1])
    expect(completed.dailyBonus).toEqual({ date: '2026-12-11', applied: true })
  })

  it('carrega um save antigo sem dailyBonus', () => {
    const storage = makeStorage()
    storage.setItem(STORAGE_KEY, JSON.stringify({ xp: 400, completed: [3, 4] }))

    expect(loadProgress(storage)).toEqual({ xp: 400, completed: [3, 4] })
  })

  it('carrega e preserva o dailyBonus de um save novo', () => {
    const storage = makeStorage()
    const saved = {
      xp: 400,
      completed: [3],
      dailyBonus: { date: '2026-12-11', applied: true },
    }
    storage.setItem(STORAGE_KEY, JSON.stringify(saved))

    expect(loadProgress(storage)).toEqual(saved)
  })

  it('ignora um dailyBonus inválido sem perder o progresso', () => {
    const storage = makeStorage()
    storage.setItem(
      STORAGE_KEY,
      JSON.stringify({ xp: 400, completed: [3], dailyBonus: 'ontem' }),
    )

    expect(loadProgress(storage)).toEqual({ xp: 400, completed: [3] })
  })
})
