import { useEffect, useState } from 'react'
import {
  completeChallenge,
  DAILY_BONUS_XP,
  grantDailyBonus,
  hasDailyBonus,
  isChallengeCompleted,
  levelFromXp,
  loadProgress,
  progressWithinLevel,
  resetProgress,
  saveProgress,
  type Progress,
} from '../lib/progress'

export interface UseProgress {
  progress: Progress
  level: number
  levelProgress: number
  isCompleted: (id: number) => boolean
  complete: (id: number, xp: number) => boolean
  /** Concede o bônus do dia; devolve o XP dado (0 se já foi hoje). */
  claimDailyBonus: (now?: Date) => number
  reset: () => void
  reload: () => void
}

export function useProgress(): UseProgress {
  const [progress, setProgress] = useState<Progress>(loadProgress)

  useEffect(() => {
    saveProgress(progress)
  }, [progress])

  function isCompleted(id: number): boolean {
    return isChallengeCompleted(progress, id)
  }

  /** Marca o desafio como concluído; devolve true se foi a primeira vez. */
  function complete(id: number, xp: number): boolean {
    if (isChallengeCompleted(progress, id)) return false
    setProgress((current) => completeChallenge(current, id, xp))
    return true
  }

  /** Concede o bônus diário; devolve o XP aplicado (0 se já foi hoje). */
  function claimDailyBonus(now: Date = new Date()): number {
    if (hasDailyBonus(progress, now)) return 0
    setProgress((current) => grantDailyBonus(current, now))
    return DAILY_BONUS_XP
  }

  return {
    progress,
    level: levelFromXp(progress.xp),
    levelProgress: progressWithinLevel(progress.xp),
    isCompleted,
    complete,
    claimDailyBonus,
    reset: () => setProgress(resetProgress()),
    reload: () => setProgress(loadProgress()),
  }
}
