import { CHALLENGES } from './challenges'

const DAY_MS = 86_400_000

/** Índice do desafio do dia, determinístico pela data (UTC). */
export function dailyChallengeIndex(now: Date = new Date()): number {
  const day = Math.floor(now.getTime() / DAY_MS)
  const size = CHALLENGES.length
  return ((day % size) + size) % size
}

export function dailyChallenge(now: Date = new Date()) {
  return CHALLENGES[dailyChallengeIndex(now)]
}
