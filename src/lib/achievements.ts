import { CHALLENGES } from './challenges'
import type { Progress } from './progress'

export interface Achievement {
  id: string
  name: string
  description: string
  check: (progress: Progress) => boolean
}

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-spell',
    name: 'Primeiro Feitiço',
    description: 'Domine seu primeiro desafio',
    check: (progress) => progress.completed.length >= 1,
  },
  {
    id: 'apprentice',
    name: 'Aprendiz',
    description: 'Alcance o nível 2',
    check: (progress) => progress.xp >= 200,
  },
  {
    id: 'half-way',
    name: 'Meio Caminho',
    description: 'Domine metade da jornada',
    check: (progress) =>
      progress.completed.length >= Math.ceil(CHALLENGES.length / 2),
  },
  {
    id: 'rich',
    name: 'Mestre do Ouro',
    description: 'Acumule 1000 XP',
    check: (progress) => progress.xp >= 1000,
  },
  {
    id: 'legend',
    name: 'Lenda da Guilda',
    description: 'Domine todos os desafios',
    check: (progress) => progress.completed.length >= CHALLENGES.length,
  },
]

export function unlockedAchievements(progress: Progress): Achievement[] {
  return ACHIEVEMENTS.filter((achievement) => achievement.check(progress))
}
