/**
 * Progressão do jogador: XP, nível e desafios dominados.
 * Toda a lógica é pura para poder ser testada sem React; o hook useProgress
 * apenas guarda o estado e persiste no localStorage.
 */

export const STORAGE_KEY = 'queryquest:progress:v1'
export const XP_PER_LEVEL = 200

export interface Progress {
  xp: number
  completed: number[]
}

export function getStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null
    return localStorage
  } catch {
    return null
  }
}

export function loadProgress(storage: Storage | null = getStorage()): Progress {
  if (storage) {
    try {
      const raw = storage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as Progress
        if (typeof parsed.xp === 'number' && Array.isArray(parsed.completed)) {
          return parsed
        }
      }
    } catch {
      /* save corrompido: recomeça */
    }
  }
  return { xp: 0, completed: [] }
}

export function saveProgress(
  progress: Progress,
  storage: Storage | null = getStorage(),
): void {
  if (!storage) return
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    /* storage indisponível: mantém só em memória */
  }
}

export function levelFromXp(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1
}

/** Fração (0 a 1) do XP já conquistado dentro do nível atual. */
export function progressWithinLevel(xp: number): number {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL
}

export function isChallengeCompleted(progress: Progress, id: number): boolean {
  return progress.completed.includes(id)
}

/** Concede o XP do desafio uma única vez; repetir não altera o progresso. */
export function completeChallenge(progress: Progress, id: number, xp: number): Progress {
  if (progress.completed.includes(id)) return progress
  return { xp: progress.xp + xp, completed: [...progress.completed, id] }
}

/** Zera a jornada e persiste o novo estado. */
export function resetProgress(storage: Storage | null = getStorage()): Progress {
  const fresh: Progress = { xp: 0, completed: [] }
  saveProgress(fresh, storage)
  return fresh
}
