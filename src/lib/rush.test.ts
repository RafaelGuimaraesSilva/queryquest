import { describe, expect, it } from 'vitest'
import {
  initialRush,
  isBetterRushRecord,
  loadRushRecord,
  registerRushVictory,
  rushElapsed,
  saveRushRecord,
  startRush,
  stopRush,
} from './rush'

function memoryStorage(): Storage {
  const data = new Map<string, string>()
  return {
    get length() {
      return data.size
    },
    clear: () => data.clear(),
    getItem: (key: string) => data.get(key) ?? null,
    key: (index: number) => [...data.keys()][index] ?? null,
    removeItem: (key: string) => void data.delete(key),
    setItem: (key: string, value: string) => void data.set(key, value),
  }
}

describe('rush', () => {
  it('começa zerado e ativo', () => {
    const rush = startRush(1000)
    expect(rush).toEqual({ active: true, defeated: 0, startedAt: 1000 })
  })

  it('conta vitórias e termina no total', () => {
    let rush = startRush(0)
    const first = registerRushVictory(rush, 2)
    expect(first.finished).toBe(false)
    expect(first.state.defeated).toBe(1)
    rush = first.state
    const second = registerRushVictory(rush, 2)
    expect(second.finished).toBe(true)
    expect(second.state.active).toBe(false)
    expect(second.state.defeated).toBe(2)
  })

  it('mede o tempo desde o início', () => {
    const rush = startRush(1000)
    expect(rushElapsed(rush, 3500)).toBe(2500)
    expect(rushElapsed(initialRush, 3500)).toBe(0)
  })

  it('para a rush mantendo as vitórias', () => {
    const rush = stopRush({ active: true, defeated: 3, startedAt: 100 })
    expect(rush).toEqual({ active: false, defeated: 3, startedAt: null })
  })

  it('só troca o recorde por um tempo menor', () => {
    expect(isBetterRushRecord(100, null)).toBe(true)
    expect(isBetterRushRecord(100, 200)).toBe(true)
    expect(isBetterRushRecord(300, 200)).toBe(false)
  })

  it('persiste e lê o recorde', () => {
    const storage = memoryStorage()
    expect(loadRushRecord(storage)).toBeNull()
    saveRushRecord(4200, storage)
    expect(loadRushRecord(storage)).toBe(4200)
  })
})
