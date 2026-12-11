import { describe, expect, it } from 'vitest'
import { CATEGORIES, CHALLENGES, detectReactions } from './challenges'

describe('catálogo de desafios', () => {
  it('tem ids únicos, campos obrigatórios e categoria válida', () => {
    const ids = new Set<number>()
    for (const challenge of CHALLENGES) {
      expect(ids.has(challenge.id)).toBe(false)
      ids.add(challenge.id)
      expect(challenge.title.length).toBeGreaterThan(0)
      expect(challenge.solution.length).toBeGreaterThan(0)
      expect(challenge.starter.length).toBeGreaterThan(0)
      expect(CATEGORIES.some((category) => category.id === challenge.category)).toBe(
        true,
      )
    }
  })

  it('tem pelo menos um desafio em cada nível', () => {
    for (const category of CATEGORIES) {
      expect(CHALLENGES.some((challenge) => challenge.category === category.id)).toBe(
        true,
      )
    }
  })
})

describe('detectReactions', () => {
  it('detecta as runas básicas', () => {
    const found = detectReactions(
      'SELECT name FROM adventurers WHERE level > 5 ORDER BY name LIMIT 3',
    )

    expect([...found]).toEqual(['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'LIMIT'])
  })

  it('detecta HAVING, DISTINCT e AS', () => {
    const found = detectReactions(
      'SELECT DISTINCT name AS heroi FROM adventurers GROUP BY name HAVING COUNT(*) > 1',
    )

    expect(found.has('HAVING')).toBe(true)
    expect(found.has('DISTINCT')).toBe(true)
    expect(found.has('AS')).toBe(true)
  })

  it('detecta subquery escalar dentro de parênteses', () => {
    const found = detectReactions(
      'SELECT title FROM quests WHERE reward > ( SELECT AVG(reward) FROM quests )',
    )

    expect(found.has('SUBQUERY')).toBe(true)
  })

  it('não confunde palavras que contêm as siglas', () => {
    const found = detectReactions('SELECT name FROM adventurers')

    expect(found.has('AS')).toBe(false)
    expect(found.has('HAVING')).toBe(false)
    expect(found.has('DISTINCT')).toBe(false)
    expect(found.has('SUBQUERY')).toBe(false)
  })
})
