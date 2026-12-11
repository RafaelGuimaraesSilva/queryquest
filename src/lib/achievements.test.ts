import { describe, expect, it } from 'vitest'
import { ACHIEVEMENTS, unlockedAchievements } from './achievements'
import { CHALLENGES } from './challenges'

describe('achievements', () => {
  it('nada desbloqueado no começo', () => {
    expect(unlockedAchievements({ xp: 0, completed: [] })).toEqual([])
  })

  it('desbloqueia o primeiro feitiço e o aprendiz', () => {
    const unlocked = unlockedAchievements({ xp: 200, completed: [1] })
    expect(unlocked.map((achievement) => achievement.id)).toEqual([
      'first-spell',
      'apprentice',
    ])
  })

  it('desbloqueia a lenda ao dominar tudo', () => {
    const all = CHALLENGES.map((challenge) => challenge.id)
    const unlocked = unlockedAchievements({ xp: 5000, completed: all })
    expect(unlocked).toHaveLength(ACHIEVEMENTS.length)
  })
})
