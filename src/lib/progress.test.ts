import { describe, expect, it } from 'vitest'
import {
  completeChallenge,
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
})
