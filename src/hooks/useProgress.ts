import { useEffect, useState } from 'react'
import {
  completeChallenge,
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

  return {
    progress,
    level: levelFromXp(progress.xp),
    levelProgress: progressWithinLevel(progress.xp),
    isCompleted,
    complete,
    reset: () => setProgress(resetProgress()),
    reload: () => setProgress(loadProgress()),
  }
}
