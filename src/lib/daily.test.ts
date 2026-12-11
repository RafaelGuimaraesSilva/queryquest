import { describe, expect, it } from 'vitest'
import { CHALLENGES } from './challenges'
import { dailyChallenge, dailyChallengeIndex } from './daily'

describe('daily challenge', () => {
  const day = new Date('2026-12-11T15:00:00Z')

  it('é determinístico dentro do mesmo dia', () => {
    const later = new Date('2026-12-11T23:59:00Z')
    expect(dailyChallengeIndex(later)).toBe(dailyChallengeIndex(day))
  })

  it('avança um desafio por dia', () => {
    const next = new Date('2026-12-12T15:00:00Z')
    const expected = (dailyChallengeIndex(day) + 1) % CHALLENGES.length
    expect(dailyChallengeIndex(next)).toBe(expected)
  })

  it('sempre aponta para um desafio existente', () => {
    for (let i = 0; i < 40; i++) {
      const date = new Date(day.getTime() + i * 86_400_000)
      const index = dailyChallengeIndex(date)
      expect(index).toBeGreaterThanOrEqual(0)
      expect(index).toBeLessThan(CHALLENGES.length)
      expect(dailyChallenge(date)).toBe(CHALLENGES[index])
    }
  })
})
