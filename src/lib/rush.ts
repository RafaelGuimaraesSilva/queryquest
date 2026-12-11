import { getStorage } from './progress'

/**
 * Boss Rush: enfrente os desafios em sequência contra o relógio.
 * A lógica é pura; o App cuida do cronômetro e da navegação.
 */

export interface RushState {
  active: boolean
  defeated: number
  startedAt: number | null
}

export const RUSH_RECORD_KEY = 'queryquest:rush-record:v1'

export const initialRush: RushState = {
  active: false,
  defeated: 0,
  startedAt: null,
}

export function startRush(now: number): RushState {
  return { active: true, defeated: 0, startedAt: now }
}

export function registerRushVictory(
  state: RushState,
  total: number,
): { state: RushState; finished: boolean } {
  const defeated = state.defeated + 1
  if (defeated >= total) {
    return { state: { ...state, active: false, defeated }, finished: true }
  }
  return { state: { ...state, defeated }, finished: false }
}

export function stopRush(state: RushState): RushState {
  return { active: false, defeated: state.defeated, startedAt: null }
}

export function rushElapsed(state: RushState, now: number): number {
  return state.startedAt === null ? 0 : Math.max(0, now - state.startedAt)
}

export function isBetterRushRecord(candidate: number, record: number | null): boolean {
  return record === null || candidate < record
}

export function loadRushRecord(storage: Storage | null = getStorage()): number | null {
  if (!storage) return null
  try {
    const raw = storage.getItem(RUSH_RECORD_KEY)
    if (!raw) return null
    const value = Number(raw)
    return Number.isFinite(value) && value > 0 ? value : null
  } catch {
    return null
  }
}

export function saveRushRecord(ms: number, storage: Storage | null = getStorage()): void {
  if (!storage) return
  try {
    storage.setItem(RUSH_RECORD_KEY, String(ms))
  } catch {
    /* storage indisponível: mantém só em memória */
  }
}
